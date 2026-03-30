import { Facebook, Instagram, Linkedin, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-purple-700 text-white mt-12 rounded-t-[40px] shadow-2xl">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12">

        {/* Top Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

          {/* Brand Section */}
          <div>
            <h2 className="text-2xl font-bold tracking-wide">
              Family Connect
            </h2>
            <p className="text-sm mt-4 text-purple-100 leading-relaxed max-w-sm">
              Helping people reconnect with their loved ones through secure
              technology and smart identity matching.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <div className="flex flex-col gap-3 text-sm">
              {["Home", "About", "Cases", "Contact"].map((item) => (
                <a
                  key={item}
                  href="#"
                  className="hover:text-white hover:translate-x-1 transition duration-300"
                >
                  {item}
                </a>
              ))}
            </div>
          </div>

          {/* Social Section */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Connect With Us</h3>
            <p className="text-sm text-purple-100 mb-4">
              info@iiacademy.in
            </p>

            <div className="flex gap-4">
              {[Facebook, Instagram, Linkedin, Mail].map((Icon, index) => (
                <a
                  key={index}
                  href="#"
                  className="p-2 rounded-full bg-purple-600 hover:bg-purple-500 transition duration-300"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom Section */}
        <div className="border-t border-purple-500 mt-10 pt-5 text-center text-sm text-purple-100">
          © {new Date().getFullYear()} Family Connect. All rights reserved.
        </div>

      </div>
    </footer>
  );
}