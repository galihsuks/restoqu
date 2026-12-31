export const ConfirmDialog = ({
  message,
  show,
  action,
  cancel,
}: {
  message: string;
  show: boolean;
  action: () => void;
  cancel: () => void;
}) => {
  return (
    <div className={`alert ${show ? "show" : ""}`}>
      <div className="sub">
        <p className="mb-3">{message}</p>
        <div className="flex gap-1 justify-center">
          <button
            className="btn-putih text-sm"
            onClick={() => {
              cancel();
            }}
          >
            Batal
          </button>
          <button
            className="btn-coklat text-sm"
            onClick={() => {
              action();
            }}
          >
            Ya
          </button>
        </div>
      </div>
    </div>
  );
};
