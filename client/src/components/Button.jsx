export default function Button({ text }) {
  return (
    <button className="px-6 py-2 bg-purple-700 text-white font-medium rounded-lg shadow-md hover:bg-purple-800 transition duration-300">
      {text}
    </button>
  );
}