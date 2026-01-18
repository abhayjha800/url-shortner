import { useState } from 'react'
import axios from 'axios';
import QRCode from 'react-qr-code';
import QRCodeGenerator from 'qrcode';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;

function App() {
  const[url, setUrl] = useState('');
  const[shortUrl, setShortUrl] = useState('');
  const[copied, setCopied] = useState(false);
  const[qrImg, setQrImg] = useState('');
  const[loading, setLoading] = useState(false);

  const handleShorten = async () => {
    if (!url || loading) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/shorten`, { originalUrl: url });

      const newShortUrl  = res.data.shortUrl;
      setShortUrl(newShortUrl);
      setCopied(false);

      const qr = await QRCodeGenerator.toDataURL(newShortUrl);
      setQrImg(qr);


    } catch (error) {
      console.error('Error shortening URL:', error);
      alert('Failed to shorten URL. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const handleCopy = () => {
    if (!shortUrl) return;
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const handleDownloadQR = () => {
    if (!qrImg) return;
    const link = document.createElement('a');
    link.href = qrImg;
    link.download = 'qrcode.png';
    link.click();
  }

  return (
    <div className='min-h-screen flex flex-col items-center
    justify-center p-6'>
      <h1 className='text-4xl font-bold mb-4 text-center'>URL Shortener</h1>
      <div className='flex flex-col gap-3 w-full max-w-3xl'>
        <input className='input input-success w-full' type="text" value={url} onChange={(e) => setUrl(e.target.value)} />
        <button onClick={handleShorten} disabled={loading} className='btn btn-primary w-full sm:auto'>Shorten</button>
      </div>
      {shortUrl && (
        <div className='mt-6 flex flex-col items-center gap-4'>
          <div className='flex gap-2'>
            <input className='input input-bordered w-80 sm:w-96' type="text" value={shortUrl} readOnly />
            <button onClick={handleCopy} className='btn btn-secondary'>
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          {qrImg && (
            <div className='flex flex-col items-center gap-2'>
              <div className='p-4 border rounded-lg bg-white'>
                <img src={qrImg} alt="QR Code" />
              </div>
              <button onClick={handleDownloadQR} className='btn btn-accent'>
                Download QR Code
              </button>
            </div>
          )}
        </div>
      )}  
    </div>
  )
}

export default App;
