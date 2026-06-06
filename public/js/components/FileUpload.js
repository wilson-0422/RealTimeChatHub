const { useState, useRef } = React;

function FileUpload({ onFileUploaded }) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await api.files.upload(file);
      if (onFileUploaded) onFileUploaded(result);
    } catch (err) {
      alert('文件上传失败: ' + err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return React.createElement('div', { style: { display: 'inline' } },
    React.createElement('input', {
      type: 'file',
      ref: fileInputRef,
      onChange: handleFileSelect,
      style: { display: 'none' }
    }),
    React.createElement('button', {
      className: 'file-upload-btn',
      onClick: () => fileInputRef.current && fileInputRef.current.click(),
      disabled: uploading,
      title: '上传文件',
      type: 'button'
    }, uploading ? '⏳' : '📎')
  );
}