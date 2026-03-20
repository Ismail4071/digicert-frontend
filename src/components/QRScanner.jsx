import { useState, useRef } from "react";

const QRScanner = ({ onScan }) => {
  const [scanning, setScanning] = useState(false);
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setScanning(true);
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = canvasRef.current;
          const ctx = canvas.getContext("2d");
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);

          // Simulate QR code extraction (in real app, use jsQR library)
          // For demo: extract from filename or manual input
          console.log("QR Code scanned from image");
          setScanning(false);
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Scan failed:", error);
      setScanning(false);
    }
  };

  const handleManualInput = () => {
    const certificateId = prompt("Enter Certificate ID:");
    if (certificateId) {
      onScan(certificateId);
    }
  };

  return (
    <div className="qr-scanner">
      <canvas ref={canvasRef} style={{ display: "none" }} />
      
      <div className="scanner-options">
        <h3>📱 Scan Certificate QR Code</h3>

        <div className="scanner-buttons">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn-scan"
            disabled={scanning}
          >
            {scanning ? "Scanning..." : "📷 Upload QR Image"}
          </button>

          <button onClick={handleManualInput} className="btn-manual">
            ✏️ Enter ID Manually
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          style={{ display: "none" }}
        />
      </div>
    </div>
  );
};

export default QRScanner;