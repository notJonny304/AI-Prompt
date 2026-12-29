import React, { useState } from 'react';

export const SpeedTest: React.FC = () => {
  const [speed, setSpeed] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const testSpeed = async () => {
    setLoading(true);
    setSpeed(null);

    // A ~5MB image file from Unsplash for testing
    const testImageUrl = 'https://unsplash.com'; 
    const startTime = performance.now();

    try {
      const response = await fetch(testImageUrl, { cache: 'reload' });
      const blob = await response.blob();
      const endTime = performance.now();

      // Calculate duration in seconds
      const durationInSeconds = (endTime - startTime) / 1000;
      
      // File size in bits (Size of blob in bytes * 8)
      const fileSizeInBits = blob.size * 8;
      
      // Calculate Mbps (bits / seconds / 1,000,000)
      const speedMbps = (fileSizeInBits / durationInSeconds / (1024 * 1024)).toFixed(2);

      setSpeed(speedMbps);
    } catch (error) {
      console.error('Speed test failed:', error);
      setSpeed('Error testing speed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px', fontFamily: 'sans-serif' }}>
      <h2>Internet Speed Test</h2>
      <button 
        onClick={testSpeed} 
        disabled={loading}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          cursor: loading ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? 'Testing...' : 'Start Speed Test'}
      </button>
      {speed && (
        <div style={{ marginTop: '20px', fontSize: '24px', fontWeight: 'bold' }}>
          {speed === 'Error testing speed' ? speed : `${speed} Mbps`}
        </div>
      )}
    </div>
  );
};
