import Modal from './Modal';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'default';
  loading?: boolean;
}

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Xác nhận',
  message = 'Bạn có chắc chắn muốn thực hiện hành động này?',
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  variant = 'default',
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-[400px]">
      <div className="p-8">
        <p className="font-body text-on-surface-variant text-sm leading-relaxed">{message}</p>
      </div>
      <div className="px-8 py-5 bg-surface-container-low flex justify-end gap-3 border-t border-outline-variant/20">
        <button
          onClick={onClose}
          disabled={loading}
          className="px-5 py-2 rounded-lg font-body text-sm font-medium text-on-surface-variant hover:bg-surface-container transition-colors"
        >
          {cancelLabel}
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className={`px-5 py-2 rounded-lg font-body text-sm font-medium transition-all shadow-sm ${
            variant === 'danger'
              ? 'bg-error text-on-error hover:bg-error/90'
              : 'bg-primary text-on-primary hover:bg-primary/90'
          } ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
        >
          {loading ? 'Đang xử lý...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
