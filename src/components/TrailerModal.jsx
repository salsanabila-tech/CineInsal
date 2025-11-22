import React from 'react';

export default function TrailerModal({ trailerKey, onClose }) {
  if (!trailerKey) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-black w-full max-w-4xl p-4 rounded">
        <div className="flex justify-end">
          <button onClick={onClose} className="text-white">
            Close
          </button>
        </div>
        <div className="mt-2 aspect-video">
          <iframe title="trailer" src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`} allowFullScreen className="w-full h-full" />
        </div>
      </div>
    </div>
  );
}
