package in.meatverse.admin;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.AlertDialog;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothSocket;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.provider.Settings;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.IOException;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Bluetooth Classic (SPP) printing for 58mm ESC/POS printers such as the Posiflow PSF588,
 * which Chrome's Web Bluetooth cannot reach. The website builds the receipt bytes; this only sends them.
 * Pairing happens once in Android Bluetooth settings; pick() then lists the paired devices.
 */
@CapacitorPlugin(
    name = "ThermalPrinter",
    permissions = { @Permission(alias = "bluetooth", strings = { Manifest.permission.BLUETOOTH_CONNECT }) }
)
public class ThermalPrinterPlugin extends Plugin {

    /** Standard Serial Port Profile id that Bluetooth receipt printers listen on. */
    private static final UUID SPP = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");
    /** Bytes per write, with a short pause, so cheap printers with small buffers do not drop part of a logo. */
    private static final int CHUNK = 512;
    private static final int PAUSE_MS = 15;

    /** One thread for everything Bluetooth, so connects and print jobs never interleave. */
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private BluetoothSocket socket;
    private OutputStream out;
    private String connectedAddress;

    private BluetoothAdapter adapter() {
        BluetoothManager manager = (BluetoothManager) getContext().getSystemService(Context.BLUETOOTH_SERVICE);
        return manager == null ? null : manager.getAdapter();
    }

    /** BLUETOOTH_CONNECT is a runtime permission only from Android 12; older versions grant Bluetooth at install. */
    private boolean needsPermission() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && getPermissionState("bluetooth") != PermissionState.GRANTED;
    }

    /** Checks permission and that Bluetooth is on; rejects the call with a message staff can act on otherwise. */
    private boolean ready(PluginCall call, String retryCallback) {
        if (needsPermission()) {
            requestPermissionForAlias("bluetooth", call, retryCallback);
            return false;
        }
        BluetoothAdapter adapter = adapter();
        if (adapter == null) {
            call.reject("This device has no Bluetooth.");
            return false;
        }
        if (!adapter.isEnabled()) {
            call.reject("Bluetooth is off. Turn it on, then try again.");
            return false;
        }
        return true;
    }

    @PermissionCallback
    private void pickAfterPermission(PluginCall call) {
        if (needsPermission()) call.reject("Allow Nearby devices for Meatverse Admin to use the printer.");
        else pick(call);
    }

    @PermissionCallback
    private void connectAfterPermission(PluginCall call) {
        if (needsPermission()) call.reject("Allow Nearby devices for Meatverse Admin to use the printer.");
        else connect(call);
    }

    @PermissionCallback
    private void writeAfterPermission(PluginCall call) {
        if (needsPermission()) call.reject("Allow Nearby devices for Meatverse Admin to use the printer.");
        else write(call);
    }

    /** Shows the paired devices in a list and resolves { address, name } for the one tapped. */
    @SuppressLint("MissingPermission")
    @PluginMethod
    public void pick(PluginCall call) {
        if (!ready(call, "pickAfterPermission")) return;
        Set<BluetoothDevice> bonded = adapter().getBondedDevices();
        if (bonded == null || bonded.isEmpty()) {
            openBluetoothSettings();
            call.reject("No paired printer. Pair it in Bluetooth settings (PIN is often 0000 or 1234), then tap Connect again.");
            return;
        }
        List<BluetoothDevice> devices = new ArrayList<>(bonded);
        String[] labels = new String[devices.size()];
        for (int i = 0; i < devices.size(); i++) {
            String name = devices.get(i).getName();
            labels[i] = (name == null || name.isEmpty() ? "Unknown device" : name) + "\n" + devices.get(i).getAddress();
        }
        getActivity().runOnUiThread(() ->
            new AlertDialog.Builder(getActivity())
                .setTitle("Choose the printer")
                .setItems(labels, (dialog, which) -> {
                    BluetoothDevice device = devices.get(which);
                    JSObject result = new JSObject();
                    result.put("address", device.getAddress());
                    result.put("name", device.getName() == null ? device.getAddress() : device.getName());
                    call.resolve(result);
                })
                .setNeutralButton("Pair new printer", (dialog, which) -> {
                    openBluetoothSettings();
                    call.reject("Pair the printer in Bluetooth settings, then tap Connect again.");
                })
                .setOnCancelListener(dialog -> call.reject("No printer chosen."))
                .show()
        );
    }

    /** Opens the link to { address }. Resolves once the printer accepts the connection. */
    @PluginMethod
    public void connect(PluginCall call) {
        if (!ready(call, "connectAfterPermission")) return;
        String address = call.getString("address");
        if (address == null) {
            call.reject("No printer address.");
            return;
        }
        worker.execute(() -> {
            try {
                open(address);
                call.resolve();
            } catch (Exception e) {
                call.reject("Could not reach the printer. Check it is on and nearby.", e);
            }
        });
    }

    /** Sends base64 { data } to { address }, reconnecting first if the link dropped, and retrying once if a write fails. */
    @PluginMethod
    public void write(PluginCall call) {
        if (!ready(call, "writeAfterPermission")) return;
        String address = call.getString("address");
        String data = call.getString("data");
        if (address == null || data == null) {
            call.reject("Nothing to print.");
            return;
        }
        byte[] bytes = Base64.decode(data, Base64.DEFAULT);
        worker.execute(() -> {
            try {
                send(address, bytes);
                call.resolve();
            } catch (IOException first) {
                close();
                try {
                    send(address, bytes);
                    call.resolve();
                } catch (Exception e) {
                    close();
                    call.reject("Could not reach the printer. Check it is on and nearby.", e);
                }
            } catch (Exception e) {
                close();
                call.reject("Could not reach the printer. Check it is on and nearby.", e);
            }
        });
    }

    @PluginMethod
    public void disconnect(PluginCall call) {
        worker.execute(() -> {
            close();
            call.resolve();
        });
    }

    private void send(String address, byte[] bytes) throws IOException, InterruptedException {
        if (out == null || socket == null || !socket.isConnected() || !address.equals(connectedAddress)) open(address);
        for (int i = 0; i < bytes.length; i += CHUNK) {
            out.write(bytes, i, Math.min(CHUNK, bytes.length - i));
            out.flush();
            Thread.sleep(PAUSE_MS);
        }
    }

    /** Secure RFCOMM first; some cheap printers only accept the insecure kind, so that is tried next. */
    @SuppressLint("MissingPermission")
    private void open(String address) throws IOException {
        close();
        BluetoothAdapter adapter = adapter();
        if (adapter == null) throw new IOException("No Bluetooth");
        BluetoothDevice device = adapter.getRemoteDevice(address);
        adapter.cancelDiscovery();
        BluetoothSocket next;
        try {
            next = device.createRfcommSocketToServiceRecord(SPP);
            next.connect();
        } catch (IOException secureFailed) {
            next = device.createInsecureRfcommSocketToServiceRecord(SPP);
            next.connect();
        }
        socket = next;
        out = next.getOutputStream();
        connectedAddress = address;
    }

    private void close() {
        try {
            if (socket != null) socket.close();
        } catch (IOException ignored) {
            // Already closed.
        }
        socket = null;
        out = null;
        connectedAddress = null;
    }

    private void openBluetoothSettings() {
        Intent intent = new Intent(Settings.ACTION_BLUETOOTH_SETTINGS);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);
    }

    @Override
    protected void handleOnDestroy() {
        close();
        worker.shutdown();
    }
}
