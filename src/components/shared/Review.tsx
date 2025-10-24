// src/components/Reviews.tsx
"use client";

import { useState, useEffect } from "react";
import { Star, ArrowLeft, ArrowRight, Quote } from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

const reviews = [
  {
    name: "Leslie Alexander",
    role: "Graphic Designer",
    text: "From start to finish, it was an excellent experience for us, so we definitely plan to use them again.",
    img: "/user1.jpg",
    rating: 5
  },
  {
    name: "Darlene Robertson",
    role: "Project Manager",
    text: "Lorem ipsum dolor sit amet consectetur. Diam lacinia ut nunc proin pulvinar in.",
    img: "/user2.jpg",
    rating: 4
  },
  {
    name: "Eleanor Pena",
    role: "UX Designer",
    text: "We were impressed with how well Momentum Design collaborated with us.",
    img: "/user3.jpg",
    rating: 5
  },
  {
    name: "Robert Fox",
    role: "Web Developer",
    text: "The platform has completely transformed how I manage my classroom. My students are more engaged than ever!",
    img: "/user4.jpg",
    rating: 5
  },
  {
    name: "Jane Smith",
    role: "Science Teacher",
    text: "I've tried many educational tools, but this one stands out for its simplicity and powerful features.",
    img: "/user5.jpg",
    rating: 4
  },
  {
    name: "John Carter",
    role: "School Principal",
    text: "Implementation was smooth and the support team was incredibly helpful throughout the process.",
    img: "/user6.jpg",
    rating: 5
  },
];

export default function Reviews() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsToShow, setItemsToShow] = useState(3);

  // Handle responsive display
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setItemsToShow(1);
      } else if (window.innerWidth < 1024) {
        setItemsToShow(2);
      } else {
        setItemsToShow(3);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex + itemsToShow >= reviews.length ? 0 : prevIndex + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? Math.max(0, reviews.length - itemsToShow) : prevIndex - 1
    );
  };

  // Get visible reviews based on current index and items to show
  const visibleReviews = [];
  for (let i = 0; i < itemsToShow; i++) {
    const index = (currentIndex + i) % reviews.length;
    visibleReviews.push(reviews[index]);
  }

  // Dots for mobile indicator
  const totalSlides = Math.ceil(reviews.length / itemsToShow);

  return (
    <section className="w-full bg-gradient-to-b from-gray-50 to-white py-16 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              Loved by educators worldwide
            </h2>
            <div className="flex flex-wrap items-center mt-3 gap-2">
              {/* Stars */}
              <div className="flex text-yellow-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-current" />
                ))}
              </div>
              <p className="text-gray-900 font-semibold">4.8 out of 5</p>
              <p className="text-gray-500">
                based on{" "}
                <a href="#" className="underline hover:text-blue-600 transition-colors">
                  48,027 reviews
                </a>
              </p>
            </div>
          </div>

          {/* Arrows */}
          <div className="flex gap-3">
            <button 
              onClick={prevSlide}
              className="p-3 rounded-full border border-gray-300 hover:bg-gray-100 transition-colors"
              aria-label="Previous reviews"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <button 
              onClick={nextSlide}
              className="p-3 rounded-full border border-gray-300 hover:bg-gray-100 transition-colors"
              aria-label="Next reviews"
            >
              <ArrowRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Review Cards Carousel */}
        <div className="mt-10 relative">
          <div className="overflow-hidden">
            <motion.div 
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              key={currentIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {visibleReviews.map((review, i) => (
                <motion.div
                  key={`${currentIndex}-${i}`}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.3, delay: i * 0.1 }}
                  className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow relative"
                >
                  {/* Quote icon */}
                  <Quote className="w-8 h-8 text-blue-100 absolute top-4 right-4" />
                  
                  {/* Stars */}
                  <div className="flex text-yellow-500 mb-4">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  
                  <p className="text-gray-700 text-sm leading-relaxed mb-6 italic">
                    "{review.text}"
                  </p>
                  
                  <div className="flex items-center gap-4 mt-auto pt-4 border-t border-gray-100">
                    <div className="relative">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold">
                        {review.name.charAt(0)}
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{review.name}</p>
                      <p className="text-sm text-gray-500">{review.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Dots indicator for mobile */}
          <div className="flex justify-center mt-8 space-x-2 md:hidden">
            {Array.from({ length: totalSlides }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index * itemsToShow)}
                className={`w-2 h-2 rounded-full ${
                  Math.floor(currentIndex / itemsToShow) === index 
                    ? 'bg-blue-600' 
                    : 'bg-gray-300'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Trusted by text */}
        <div className="mt-16 text-center">
          <p className="text-gray-500 text-sm uppercase tracking-wider mb-4">Trusted by educators at</p>
          <div className="flex flex-wrap justify-center gap-8 items-center opacity-60">
            <div className="font-bold text-gray-700">Stanford</div>
            <div className="font-bold text-gray-700">Harvard</div>
            <div className="font-bold text-gray-700">MIT</div>
            <div className="font-bold text-gray-700">Berkeley</div>
            <div className="font-bold text-gray-700">Yale</div>
          </div>
        </div>
      </div>
    </section>
  );
}