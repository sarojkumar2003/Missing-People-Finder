export default function Contact() {
  const helplines = [
    {
      title: "Police Emergency",
      number: "100",
      description: "Call immediately if you see a missing person or need urgent police help.",
      color: "bg-red-500"
    },
    {
      title: "Missing Children Helpline",
      number: "1098",
      description: "National child helpline for reporting missing or lost children.",
      color: "bg-blue-500"
    },
    {
      title: "Women Helpline",
      number: "1091",
      description: "Emergency support for women in distress.",
      color: "bg-pink-500"
    },
    {
      title: "Senior Citizen Helpline",
      number: "14567",
      description: "Help for missing or distressed elderly citizens.",
      color: "bg-green-500"
    },
    {
      title: "Emergency Response Support",
      number: "112",
      description: "National emergency helpline for immediate assistance.",
      color: "bg-purple-500"
    },
    {
      title: "Family Connect Support",
      number: "+91 98765 43210",
      description: "Contact our platform support team for help with cases.",
      color: "bg-indigo-500"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">

      <div className="max-w-6xl mx-auto px-6">

        {/* Title */}
        <h1 className="text-4xl font-bold text-center text-purple-700 mb-6">
          Emergency Helpline Numbers
        </h1>

        <p className="text-center text-gray-600 max-w-2xl mx-auto mb-12">
          If you encounter a missing person or need urgent help, please contact
          the following emergency helplines. These services operate 24/7 to
          assist families and authorities.
        </p>

        {/* Helpline Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

          {helplines.map((item, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition"
            >

              <div className={`w-12 h-12 ${item.color} rounded-lg flex items-center justify-center text-white font-bold text-lg`}>
                ☎
              </div>

              <h3 className="text-xl font-semibold mt-4 text-purple-700">
                {item.title}
              </h3>

              <p className="text-gray-600 text-sm mt-2">
                {item.description}
              </p>

              <p className="mt-4 text-2xl font-bold text-gray-800">
                {item.number}
              </p>

            </div>
          ))}

        </div>

      </div>

    </div>
  );
}