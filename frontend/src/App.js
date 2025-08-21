import React, { useState } from 'react';

const App = () => {
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState('');
  const [extractedContent, setExtractedContent] = useState('');
  const [jsonContent, setJsonContent] = useState({});
  const [warnings, setWarnings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [documentId, setDocumentId] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setUrl('');
  };

  const handleUrlChange = (e) => {
    setUrl(e.target.value);
    setFile(null);
  };

  const handleUpload = async () => {
    if (!file && !url) {
      alert('Vui lòng chọn file hoặc nhập URL.');
      return;
    }

    setLoading(true);
    setExtractedContent('');
    setJsonContent({});
    setWarnings([]);

    const formData = new FormData();
    if (file) {
      formData.append('file', file);
    } else if (url) {
      formData.append('url', url);
    }

    try {
      const response = await fetch('http://localhost:9999/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (response.ok) {
        setDocumentId(data.documentId);
        setExtractedContent(data.content);
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error('Lỗi khi tải lên:', error);
      alert('Đã xảy ra lỗi khi tải lên tài liệu.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:9999/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          documentId: documentId,
          content: extractedContent,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setJsonContent(data.extractedData);
        if (data.warnings) {
          setWarnings(Object.entries(data.warnings).map(([key, value]) => `${key}: ${value}`));
        }
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error('Lỗi khi phân tích:', error);
      alert('Đã xảy ra lỗi khi phân tích tài liệu.');
    } finally {
      setLoading(false);
    }
  };

  // Function to download JSON
  const handleDownload = () => {
    const jsonString = JSON.stringify(jsonContent, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "data.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Function to clear data
  const handleClear = () => {
    setFile(null);
    setUrl('');
    setExtractedContent('');
    setJsonContent({});
    setWarnings([]);
    setDocumentId('');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 font-sans">
      <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex justify-between items-center mb-6 border-b pb-4">
          <h1 className="text-3xl font-extrabold text-teal-600">
            DataSense
          </h1>
          <div className="flex space-x-2">
            <button
              onClick={handleAnalyze}
              className="px-4 py-2 bg-blue-500 text-white rounded-md shadow-md hover:bg-blue-600 transition-colors"
            >
              Phân tích
            </button>
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-green-500 text-white rounded-md shadow-md hover:bg-green-600 transition-colors"
            >
              Tải về JSON
            </button>
            <button
              onClick={handleClear}
              className="px-4 py-2 bg-red-500 text-white rounded-md shadow-md hover:bg-red-600 transition-colors"
            >
              Xóa dữ liệu tạm
            </button>
            <button className="px-4 py-2 bg-gray-500 text-white rounded-md shadow-md hover:bg-gray-600 transition-colors">
              Hướng dẫn
            </button>
          </div>
        </div>

        {/* Main Content Area - Two Columns */}
        <div className="flex flex-col md:flex-row gap-6">
          {/* Left Column: Upload and Extracted Content */}
          <div className="md:w-1/2 flex flex-col space-y-6">
            <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
              <p className="mb-2 text-gray-700">Kéo và thả file PDF hoặc nhấn để chọn</p>
              <input
                type="file"
                onChange={handleFileChange}
                className="w-full p-2 border border-gray-300 rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
              />
              <p className="text-gray-500 text-sm mt-2">Chấp nhận: .pdf, tối đa 5MB</p>
            </div>
            <div className="p-4 border border-gray-300 rounded-lg">
              <p className="mb-2 text-gray-700">Hoặc nhập URL:</p>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={url}
                  onChange={handleUrlChange}
                  placeholder="Nhập URL (https://...)"
                  className="flex-grow p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <button
                  onClick={handleUpload}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Kiểm tra
                </button>
              </div>
            </div>
            
            
            <div className="bg-white p-4 rounded-lg flex-grow overflow-auto border border-gray-300" style={{ height: '400px' }}>
              <pre className="whitespace-pre-wrap break-words text-sm text-gray-800">
                {extractedContent || 'Nội dung sẽ hiển thị ở đây sau khi tải lên.'}
              </pre>
            </div>
          </div>

          {/* Right Column: JSON Editor and Key-Value Display */}
          <div className="md:w-1/2 flex flex-col space-y-4">
            <div className="flex justify-start space-x-2">
              <button className="px-4 py-2 border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 transition-colors">
                Tree View
              </button>
              <button className="px-4 py-2 border border-gray-400 text-gray-600 rounded-md hover:bg-gray-100 transition-colors">
                Code View
              </button>
            </div>
            
            <div className="flex-grow bg-white border border-gray-300 rounded-lg p-4 overflow-auto" style={{ height: '400px' }}>
              <pre className="text-sm">
                {JSON.stringify(jsonContent, null, 2)}
              </pre>
            </div>

            {warnings.length > 0 && (
              <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                <h3 className="font-bold">Cảnh báo:</h3>
                <ul className="list-disc list-inside mt-2">
                  {warnings.map((warning, index) => (
                    <li key={index} className="text-sm">{warning}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
