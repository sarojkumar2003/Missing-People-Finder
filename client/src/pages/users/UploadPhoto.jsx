import { useState } from "react";

export default function UploadPhoto() {
  const [image, setImage] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Photo uploaded successfully!");
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 px-6">
      <div className="max-w-3xl mx-auto bg-white shadow-md rounded-2xl p-8">

        {/* Heading */}
        <h1 className="text-3xl font-bold text-purple-700 mb-2">
          Upload Photo
        </h1>
        <p className="text-gray-600 mb-6">
          Upload a clear photo for identity verification.
        </p>

        {/* Upload Form */}
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Upload Box */}
          <label className="block border-2 border-dashed border-purple-300 rounded-xl p-6 text-center cursor-pointer hover:bg-purple-50 transition">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            <p className="text-purple-700 font-medium">
              Click to upload photo
            </p>
            <p className="text-sm text-gray-500 mt-1">
              PNG, JPG, JPEG supported
            </p>
          </label>

          {/* Preview */}
          {image && (
            <div className="mt-4">
              <h2 className="text-lg font-semibold text-purple-700 mb-2">
                Preview
              </h2>
              <img
                src={image}
                alt="Preview"
                className="w-full max-h-80 object-cover rounded-xl shadow"
              />
            </div>
          )}

          {/* Button */}
          <button
            type="submit"
            className="w-full bg-purple-700 text-white py-3 rounded-lg font-medium hover:bg-purple-800 transition"
          >
            Upload Photo
          </button>

        </form>
      </div>
    </div>
  );
}