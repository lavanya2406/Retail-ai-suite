import React, { useState, useRef, useEffect } from 'react';
import {
  ScanFace,
  Camera,
  FileText,
  ShoppingCart,
  RefreshCw,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

function SmartCheckout() {
  const [useCamera, setUseCamera] = useState(false);
  const [streamActive, setStreamActive] = useState(false);
  const [loading, setLoading] = useState(false);

  const [annotatedFrame, setAnnotatedFrame] = useState(null);
  const [detectedItems, setDetectedItems] = useState([]);
  const [totalBill, setTotalBill] = useState(0.0);
  const [cartId, setCartId] = useState(null);
  const [checkoutComplete, setCheckoutComplete] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const sampleImages = {
    A: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='480' viewBox='0 0 640 480'><rect width='100%' height='100%' fill='%23111827'/><circle cx='200' cy='240' r='60' fill='%23ef4444'/><rect x='360' y='140' width='100' height='200' rx='10' fill='%23a78bfa'/><text x='170' y='245' font-family='sans-serif' font-size='16' fill='white'>Apples (1kg)</text><text x='385' y='245' font-family='sans-serif' font-size='16' fill='white'>Milk (1L)</text></svg>",

    B: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='480' viewBox='0 0 640 480'><rect width='100%' height='100%' fill='%23111827'/><rect x='160' y='180' width='120' height='120' rx='20' fill='%23f87171'/><circle cx='420' cy='240' r='50' fill='%23fbbf24'/><text x='180' y='245' font-family='sans-serif' font-size='14' fill='white'>Smartwatch</text><text x='390' y='245' font-family='sans-serif' font-size='14' fill='white'>Earbuds</text></svg>",

    C: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='480' viewBox='0 0 640 480'><rect width='100%' height='100%' fill='%23111827'/><rect x='150' y='150' width='110' height='180' rx='5' fill='%2360a5fa'/><circle cx='320' cy='280' r='45' fill='%2334d399'/><rect x='420' y='200' width='80' height='160' rx='15' fill='%23fbbf24'/><text x='185' y='245' font-family='sans-serif' font-size='14' fill='white'>Bread</text><text x='295' y='285' font-family='sans-serif' font-size='14' fill='white'>Apples</text><text x='435' y='285' font-family='sans-serif' font-size='14' fill='white'>Citrus Drink</text></svg>"
  };

  const processStaticSample = async (sampleKey) => {
    setLoading(true);
    setCheckoutComplete(false);

    const img = new Image();
    img.src = sampleImages[sampleKey];

    img.onload = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      const base64Png = canvas.toDataURL('image/jpeg');

      await uploadFrame(base64Png);
    };
  };

  const uploadFrame = async (base64Data) => {
    try {
      const res = await fetch('/api/checkout/detect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          image_base64: base64Data
        })
      });

      if (res.ok) {
        const data = await res.json();

        setAnnotatedFrame(data.annotated_image);
        setDetectedItems(data.detected_items);
        setTotalBill(data.total_bill);
        setCartId(data.cart_id);
      }
    } catch (e) {
      console.error('CV detection upload failed', e);
    } finally {
      setLoading(false);
    }
  };

  const startCamera = async () => {
    setUseCamera(true);
    setCheckoutComplete(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: 640,
          height: 480
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setStreamActive(true);
      }
    } catch (err) {
      console.error('Webcam access blocked or unavailable:', err);

      setUseCamera(false);

      alert(
        'Could not access system webcam. Switching to simulation mode!'
      );
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }

    setStreamActive(false);
    setUseCamera(false);
  };

  useEffect(() => {
    let captureInterval = null;

    if (streamActive && useCamera) {
      captureInterval = setInterval(() => {
        captureFrame();
      }, 3000); // Every 3 seconds capture a frame
    }

    return () => {
      if (captureInterval) clearInterval(captureInterval);
    };
  }, [streamActive, useCamera]);

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current && streamActive) {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      const ctx = canvas.getContext('2d');

      ctx.drawImage(video, 0, 0, 640, 480);

      const frameBase64 = canvas.toDataURL('image/jpeg', 0.8);

      uploadFrame(frameBase64);
    }
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach((track) => track.stop());
      }
    };
  }, []);

  const executeSimulatedCheckout = () => {
    setCheckoutComplete(true);
  };

  const resetScanner = () => {
    setAnnotatedFrame(null);
    setDetectedItems([]);
    setTotalBill(0.0);
    setCartId(null);
    setCheckoutComplete(false);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
          <ScanFace className="w-8 h-8 text-pink-400" />
          CV Smart Checkout Conveyor
        </h2>

        <p className="text-sm text-slate-600 dark:text-slate-400">
          Smart AI-based checkout using object detection.
        </p>
      </div>

      <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 p-4 bg-white dark:bg-slate-900">
        <canvas
          ref={canvasRef}
          width="640"
          height="480"
          className="hidden"
        />

        {useCamera && streamActive && (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full rounded-xl"
          />
        )}

        {annotatedFrame && (
          <img
            src={annotatedFrame}
            alt="Detected"
            className="w-full rounded-xl mt-4"
          />
        )}

        {loading && (
          <div className="flex items-center gap-2 mt-4 text-pink-400">
            <RefreshCw className="animate-spin w-4 h-4" />
            Processing Frame...
          </div>
        )}
      </div>

      <div className="flex gap-4 flex-wrap">
        <button
          onClick={() => processStaticSample('A')}
          className="px-4 py-2 bg-pink-600 rounded-lg text-white"
        >
          Grocery Basket
        </button>

        <button
          onClick={() => processStaticSample('B')}
          className="px-4 py-2 bg-pink-600 rounded-lg text-white"
        >
          Tech Pack
        </button>

        <button
          onClick={() => processStaticSample('C')}
          className="px-4 py-2 bg-pink-600 rounded-lg text-white"
        >
          Lunch Combo
        </button>

        <button
          onClick={startCamera}
          className="px-4 py-2 bg-blue-600 rounded-lg text-white"
        >
          Start Camera
        </button>

        <button
          onClick={stopCamera}
          className="px-4 py-2 bg-red-600 rounded-lg text-white"
        >
          Stop Camera
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 bg-white dark:bg-slate-900">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
          Billing Summary
        </h3>

        {detectedItems.length === 0 ? (
          <p className="text-slate-600 dark:text-slate-400">
            No items detected
          </p>
        ) : (
          <div className="space-y-3">
            {detectedItems.map((item, idx) => (
              <div
                key={idx}
                className="flex justify-between text-slate-900 dark:text-white"
              >
                <span>{item.class_name}</span>
                <span>${item.price}</span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 border-t border-slate-200 dark:border-slate-700 pt-4">
          <div className="flex justify-between text-slate-900 dark:text-white font-bold">
            <span>Total</span>
            <span>${(totalBill * 1.08).toFixed(2)}</span>
          </div>
        </div>

        <button
          onClick={executeSimulatedCheckout}
          className="mt-6 w-full py-3 bg-emerald-600 rounded-xl text-white font-bold"
        >
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            Complete Checkout
          </div>
        </button>

        {checkoutComplete && (
          <div className="mt-4 flex items-center gap-2 text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
            Checkout Completed Successfully
          </div>
        )}
      </div>
    </div>
  );
}

export default SmartCheckout;