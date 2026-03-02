import React from "react";
import { useNavigate } from "react-router-dom";

const Footer = () => {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  const footerSections = [
    {
      title: "Product",
      links: [
        { name: "Features", path: "#" },
        { name: "Pricing", path: "#" },
        { name: "Safety", path: "#" },
        { name: "Blog", path: "#" },
      ],
    },
    {
      title: "Company",
      links: [
        { name: "About Us", path: "/" },
        { name: "Careers", path: "#" },
        { name: "Press", path: "#" },
        { name: "Newsroom", path: "#" },
      ],
    },
    {
      title: "Support",
      links: [
        { name: "Help Center", path: "#" },
        { name: "Contact Us", path: "#" },
        { name: "Report Safety", path: "#" },
        { name: "Accessibility", path: "#" },
      ],
    },
    {
      title: "Legal",
      links: [
        { name: "Terms of Service", path: "#" },
        { name: "Privacy Policy", path: "#" },
        { name: "Cookie Policy", path: "#" },
        { name: "Licensing", path: "#" },
      ],
    },
  ];

  const socialLinks = [
    { icon: "📘", name: "Facebook", url: "#" },
    { icon: "🐦", name: "Twitter", url: "#" },
    { icon: "📷", name: "Instagram", url: "#" },
    { icon: "🎥", name: "YouTube", url: "#" },
    { icon: "💼", name: "LinkedIn", url: "#" },
  ];

  return (
    <footer className="bg-gray-900 text-gray-300 pt-16 pb-8">
      <div className="container-custom">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-3xl">🚗</span>
              <span className="text-2xl font-bold text-white">Wave</span>
            </div>
            <p className="text-sm text-gray-400 mb-4">
              Go anywhere with Wave. Fast, safe & affordable rides at your
              fingertips.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  title={social.name}
                  className="w-10 h-10 rounded-full bg-gray-800 hover:bg-blue-600 flex items-center justify-center transition text-lg"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Footer Links */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-white font-semibold mb-4">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.path}
                      onClick={(e) => {
                        if (link.path.startsWith("/")) {
                          e.preventDefault();
                          navigate(link.path);
                        }
                      }}
                      className="text-sm text-gray-400 hover:text-white transition"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 my-8"></div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Copyright */}
          <div className="text-sm text-gray-400">
            <p>© {currentYear} Wave Mobility. All rights reserved.</p>
          </div>

          {/* Bottom Links */}
          <div className="flex gap-6 flex-wrap justify-center">
            <a
              href="#"
              className="text-sm text-gray-400 hover:text-white transition"
            >
              Terms of Service
            </a>
            <a
              href="#"
              className="text-sm text-gray-400 hover:text-white transition"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="text-sm text-gray-400 hover:text-white transition"
            >
              Cookie Settings
            </a>
          </div>

          {/* Language/Settings */}
          <div className="flex items-center gap-4">
            <select className="bg-gray-800 text-gray-300 px-3 py-1 rounded text-sm hover:bg-gray-700 transition cursor-pointer">
              <option>English</option>
              <option>Spanish</option>
              <option>French</option>
              <option>German</option>
            </select>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 pt-8 border-t border-gray-800">
          <p className="text-xs text-gray-500 text-center">
            Wave is a rideshare service platform. By using our service, you
            agree to our Terms of Service and Privacy Policy. All drivers are
            independent contractors.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
