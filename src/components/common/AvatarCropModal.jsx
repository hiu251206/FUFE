import { useState, useRef } from 'react';
import { X, ZoomIn, RotateCcw, Check } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

const CROP_SIZE = 240;

export default function AvatarCropModal({ isOpen, imageSrc, onConfirm, onCancel }) {
  const { t } = useLanguage();
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [dragging, setDragging] = useState(false);

  const imgRef = useRef(null);
  const dragStartRef = useRef({ x: 0, y: 0, startOffsetX: 0, startOffsetY: 0 });

  if (!isOpen || !imageSrc) return null;

  const baseScale =
    naturalSize.width && naturalSize.height
      ? Math.max(CROP_SIZE / naturalSize.width, CROP_SIZE / naturalSize.height)
      : 1;

  const clampOffset = (nextX, nextY, targetZoom = zoom) => {
    if (!naturalSize.width || !naturalSize.height) return { x: nextX, y: nextY };
    const totalScale = baseScale * targetZoom;
    const renderedW = naturalSize.width * totalScale;
    const renderedH = naturalSize.height * totalScale;
    const maxX = Math.max(0, (renderedW - CROP_SIZE) / 2);
    const maxY = Math.max(0, (renderedH - CROP_SIZE) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    };
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startOffsetX: offset.x,
      startOffsetY: offset.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(
      clampOffset(
        dragStartRef.current.startOffsetX + dx,
        dragStartRef.current.startOffsetY + dy
      )
    );
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleZoomChange = (nextZoom) => {
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  };

  const handleReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleApplyCrop = () => {
    const img = imgRef.current;
    if (!img || !naturalSize.width) return;

    const outputSize = 256;
    const canvas = document.createElement('canvas');
    canvas.width = outputSize;
    canvas.height = outputSize;
    const ctx = canvas.getContext('2d');

    const ratio = outputSize / CROP_SIZE;
    const totalScale = baseScale * zoom * ratio;
    const drawW = naturalSize.width * totalScale;
    const drawH = naturalSize.height * totalScale;
    const drawX = (outputSize - drawW) / 2 + offset.x * ratio;
    const drawY = (outputSize - drawH) / 2 + offset.y * ratio;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outputSize, outputSize);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const croppedFile = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
        const croppedPreviewUrl = URL.createObjectURL(blob);
        onConfirm(croppedFile, croppedPreviewUrl);
      },
      'image/jpeg',
      0.92
    );
  };

  const totalScale = baseScale * zoom;

  return (
    <div className="modal-overlay" style={{ zIndex: 2200 }} onClick={onCancel}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '400px' }}
      >
        <div className="flex-between mb-4">
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
            {t('Căn chỉnh ảnh đại diện', 'Adjust Avatar')}
          </h2>
          <button className="btn-close" onClick={onCancel} type="button">
            <X size={20} />
          </button>
        </div>

        <p className="text-muted text-center" style={{ fontSize: '0.84rem', marginBottom: '1rem' }}>
          {t(
            'Kéo ảnh để di chuyển vị trí và kéo thanh trượt để phóng to / thu nhỏ',
            'Drag image to reposition and use the slider to zoom'
          )}
        </p>

        <div
          className={`crop-circle-stage ${dragging ? 'dragging' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <img
            ref={imgRef}
            src={imageSrc}
            alt="Crop preview"
            draggable={false}
            onLoad={(e) => {
              setNaturalSize({
                width: e.currentTarget.naturalWidth,
                height: e.currentTarget.naturalHeight,
              });
            }}
            style={{
              width: naturalSize.width ? `${naturalSize.width * totalScale}px` : 'auto',
              height: naturalSize.height ? `${naturalSize.height * totalScale}px` : 'auto',
              transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
            }}
            className="crop-stage-img"
          />
          <div className="crop-circle-ring" />
        </div>

        <div className="crop-controls">
          <ZoomIn size={17} className="text-muted" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => handleZoomChange(Number(e.target.value))}
            className="crop-zoom-slider"
          />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleReset}
            title="Đặt lại vị trí"
          >
            <RotateCcw size={14} />
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            {t('Hủy', 'Cancel')}
          </button>
          <button type="button" className="btn" onClick={handleApplyCrop}>
            <Check size={16} /> {t('Áp dụng', 'Apply')}
          </button>
        </div>
      </div>
    </div>
  );
}
