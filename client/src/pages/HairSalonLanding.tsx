import React, { useState } from "react";
import { motion } from "framer-motion";

const salonsData = [
  {
    name: "Luxe Hair Studio",
    rating: 4.9,
    location: "Sydney CBD",
    category: "Haircut",
    image:
      "https://images.unsplash.com/photo-1605497788044-5a32c7078486",
  },
  {
    name: "Glow Hair Lounge",
    rating: 4.8,
    location: "Bondi",
    category: "Coloring",
    image:
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9",
  },
  {
    name: "Elite Hair Bar",
    rating: 4.7,
    location: "Parramatta",
    category: "Styling",
    image:
      "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1",
  },
];

const categories = ["All", "Haircut", "Coloring", "Styling"];

const HairSalonLanding = () => {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredSalons = salonsData.filter((salon) => {
  const searchLower = search.toLowerCase();

  return (
    (selectedCategory === "All" ||
      salon.category === selectedCategory) &&
    (
      salon.name.toLowerCase().includes(searchLower) ||
      salon.location.toLowerCase().includes(searchLower) ||
      salon.category.toLowerCase().includes(searchLower)
    )
  );
});


  return (
    <div className="min-h-screen bg-[#FFF7FD] text-[#2A2A2A]">

      {/* HERO */}
      <section className="py-24 px-6 text-center bg-[#FFE0FB] relative overflow-hidden">

        <motion.h1
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-4xl md:text-6xl font-bold mb-6"
        >
          Discover Sydney’s Best Hair Salons
        </motion.h1>

        <p className="text-lg mb-8 opacity-80">
          Soft glam. Premium service. Instant booking.
        </p>

        <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl p-4 flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Search salon..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 p-4 rounded-xl border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300"
          />

          <button className="bg-[#FF4FD8] hover:bg-pink-600 text-white px-8 py-4 rounded-xl font-semibold transition shadow-md">
            Search
          </button>
        </div>
      </section>

      {/* CATEGORY FILTER */}
      <section className="flex justify-center gap-4 flex-wrap py-12 px-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-6 py-2 rounded-full transition shadow-sm ${
              selectedCategory === cat
                ? "bg-[#FF4FD8] text-white"
                : "bg-white border border-pink-200 hover:bg-pink-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </section>
      {/* RESULTS HEADER */}
<section className="max-w-7xl mx-auto px-6 pt-6 pb-4">
  <div className="flex justify-between items-center flex-wrap gap-4">

    <h2 className="text-2xl font-bold">
      {search
        ? `Search results for "${search}"`
        : selectedCategory !== "All"
        ? `${selectedCategory} Inspirations`
        : "All Inspirations"}
    </h2>

    <p className="text-gray-400 text-sm">
      {filteredSalons.length} results
    </p>

  </div>
</section>

      {/* SALON GRID */}
<section className="max-w-7xl mx-auto px-6 pb-24">
  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">

    {filteredSalons.map((salon, index) => (
      <motion.div
        key={index}
        whileHover={{ y: -8 }}
        className="bg-white rounded-3xl shadow-md hover:shadow-xl transition duration-300 overflow-hidden"
      >

        {/* IMAGE SECTION */}
        <div className="relative">

          <img
            src={salon.image}
            alt={salon.name}
            className="h-64 w-full object-cover"
          />

          {/* Overlay Icons */}
          <div className="absolute top-4 right-4 flex gap-3">
            <button className="bg-white/80 backdrop-blur-md p-2 rounded-full shadow hover:scale-110 transition">
              ❤️
            </button>
            <button className="bg-white/80 backdrop-blur-md p-2 rounded-full shadow hover:scale-110 transition">
              ↗
            </button>
          </div>

          {/* Dot Indicators (Static Style Like Your Site) */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            <span className="w-2 h-2 bg-white rounded-full opacity-90"></span>
            <span className="w-2 h-2 bg-white rounded-full opacity-60"></span>
            <span className="w-2 h-2 bg-white rounded-full opacity-60"></span>
            <span className="w-2 h-2 bg-white rounded-full opacity-60"></span>
          </div>

        </div>

        {/* CONTENT SECTION */}
        <div className="p-6">

          <h3 className="font-semibold text-lg">
            Inspiration
          </h3>

          <p className="text-gray-500 mt-1 text-sm">
            {salon.category} • {salon.location}
          </p>

          {/* Profile */}
          <div className="flex items-center gap-3 mt-4">
            <div className="w-10 h-10 bg-[#FFE0FB] rounded-full flex items-center justify-center font-semibold text-[#FF4FD8]">
              {salon.name.charAt(0)}
            </div>

            <div>
              <p className="font-medium text-sm">
                {salon.name}
              </p>
              <p className="text-gray-400 text-xs">
                View Profile
              </p>
            </div>
          </div>

          {/* Likes */}
          <p className="text-gray-400 text-sm mt-4">
            0 likes
          </p>

        </div>
      </motion.div>
    ))}

  </div>

  {filteredSalons.length === 0 && (
    <p className="text-center text-gray-400 mt-10">
      No salons found.
    </p>
  )}
</section>


            {/* FLOATING BEAUTY PRODUCTS */}
      <section className="py-24 bg-[#FFF7FD] relative overflow-hidden">
        <h2 className="text-3xl font-bold text-center mb-16">
          Premium Beauty Essentials
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 max-w-7xl mx-auto px-6">

          {[
            {
              name: "Keratin Shine Serum",
              price: "$29",
              image:
                "https://images.unsplash.com/photo-1585386959984-a4155224a1ad",
            },
            {
              name: "Luxury Hair Mask",
              price: "$39",
              image:
                "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd",
            },
            {
              name: "Volume Boost Spray",
              price: "$24",
              image:
                "https://images.unsplash.com/photo-1596755389378-c31d21fd1273",
            },
            {
              name: "Silk Smooth Oil",
              price: "$32",
              image:
                "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb",
            },
          ].map((product, index) => (
            <motion.div
              key={index}
              animate={{ y: [0, -10, 0] }}
              transition={{
                repeat: Infinity,
                duration: 4 + index,
                ease: "easeInOut",
              }}
              className="bg-white rounded-3xl shadow-lg p-6 text-center"
            >
              <img
                src={product.image}
                alt={product.name}
                className="h-40 mx-auto object-contain mb-4"
              />
              <h3 className="font-semibold text-lg">
                {product.name}
              </h3>
              <p className="text-[#FF4FD8] font-bold mt-2">
                {product.price}
              </p>
              <button className="mt-4 bg-[#FF4FD8] hover:bg-pink-600 text-white px-6 py-2 rounded-full transition">
                Add to Cart
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* PREMIUM CONVERSION SECTION */}
      <section className="bg-[#FFE0FB] py-24 text-center px-6">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="text-4xl font-bold mb-6"
        >
          Join 20,000+ Women Who Trust Tressme
        </motion.h2>

        <p className="max-w-2xl mx-auto text-lg opacity-80 mb-10">
          Discover salons, premium beauty products, and exclusive offers —
          all in one elegant platform.
        </p>

        <motion.button
          whileHover={{ scale: 1.05 }}
          className="bg-[#FF4FD8] text-white px-12 py-4 rounded-full text-lg font-semibold shadow-xl"
        >
          Start Your Beauty Journey
        </motion.button>
      </section>


    </div>
  );
};

export default HairSalonLanding;
