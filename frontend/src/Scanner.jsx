import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Modal } from "./ui.jsx";
import { lookupProduct } from "./product.js";

// Point the camera at a barcode, or type the number under it. `onFound` gets the product for the recipe form;
// `onManual` opens an empty form when the product isn't in the database.
export default function Scanner({ onClose, onFound, onManual }) {
  const video = useRef(null);
  const busy = useRef(false);
  const [status, setStatus] = useState("Starting the camera…");
  const [typed, setTyped] = useState("");
  const [missing, setMissing] = useState("");

  const look = async (code) => {
    if (busy.current) return;
    busy.current = true;
    setMissing("");
    setStatus(`Looking up ${code}…`);
    try {
      const found = await lookupProduct(code);
      if (found) { onFound(found); return; }
      setMissing(code);
      setStatus("Point the camera at another barcode, or type the number.");
    } catch {
      setStatus("Couldn't reach the product database. Check the connection and try again.");
    }
    busy.current = false;
  };

  useEffect(() => {
    let controls = null;
    let stopped = false;
    (async () => {
      try {
        const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([import("@zxing/browser"), import("@zxing/library")]);
        const hints = new Map([[DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E]]]);
        const reader = new BrowserMultiFormatReader(hints, { delayBetweenScanAttempts: 150 });
        const c = await reader.decodeFromConstraints({ video: { facingMode: { ideal: "environment" } } }, video.current, (result) => {
          if (result && !busy.current) look(result.getText());
        });
        if (stopped) c.stop(); else { controls = c; setStatus("Point the camera at the barcode."); }
      } catch {
        if (!stopped) setStatus("The camera isn't available. Allow camera access for this site, or type the number under the barcode.");
      }
    })();
    return () => { stopped = true; controls?.stop(); };
  }, []);

  const submit = (e) => {
    e.preventDefault();
    const code = typed.replace(/\D/g, "");
    if (code.length >= 8) look(code);
  };

  return (
    <Modal title="Scan a product" onClose={onClose}>
      <div className="scanner">
        <video ref={video} muted playsInline aria-label="Camera" />
        <span className="scan-frame" aria-hidden="true" />
      </div>
      <p className="hint" aria-live="polite">{status}</p>
      {missing && (
        <p className="warn">
          <span>{missing} isn't in the product database. <button type="button" className="link-btn" onClick={onManual}>Type it in yourself</button></span>
        </p>
      )}
      <form className="scan-type" onSubmit={submit}>
        <label>Or type the number under the barcode<input inputMode="numeric" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="e.g. 811112030799" /></label>
        <button className="btn" type="submit"><Search size={15} /> Look up</button>
      </form>
    </Modal>
  );
}
