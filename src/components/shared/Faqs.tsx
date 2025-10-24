// src/app/faqs/page.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MessageCircle, Mail, ChevronDown, ChevronUp } from "lucide-react";

interface Faq {
  question: string;
  answer: string;
  category: string;
}

const faqs: Faq[] = [
  {
    question: "How do I login?",
    answer: "Upload a document to our secure servers, follow the prompt for our ID analysis and robust identity authentication process. Finally, meet with the commissioned notary public in a live video meeting.",
    category: "Account"
  },
  {
    question: "What are the costs?",
    answer: "Our plans start free with limited features. Paid tiers unlock advanced scheduling, reporting, and priority support.",
    category: "Billing"
  },
  {
    question: "How do I create an account?",
    answer: "Click the 'Sign Up' button, enter your details, and confirm your email. You'll be ready to go in minutes.",
    category: "Account"
  },
  {
    question: "How do I change my template?",
    answer: "Navigate to your dashboard, select 'Templates', and choose a new one. Changes will apply instantly.",
    category: "Features"
  },
  {
    question: "How do I import a resume?",
    answer: "Go to your profile settings, upload your resume in PDF or DOC format, and it will be processed automatically.",
    category: "Features"
  },
  {
    question: "How do I cancel my subscription?",
    answer: "Visit the billing section of your account settings, and click 'Cancel Subscription'. Your access will remain until the end of your billing cycle.",
    category: "Billing"
  },
];

const categories = ["All", "Account", "Billing", "Features"];

export default function FAQsPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = selectedCategory === "All" || faq.category === selectedCategory;
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 px-6 py-16 flex justify-center">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Section - Sidebar */}
        <div className="lg:col-span-1 space-y-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 leading-snug mb-2">
              How can we <br />help you?
            </h1>
            <p className="text-gray-600 mt-4">
              Find answers to common questions about our platform and services.
            </p>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search questions..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Categories</h3>
            <div className="space-y-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  className="w-full justify-start"
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>

          {/* Contact Support */}
          <Card className="bg-blue-50 border-blue-100">
            <CardContent className="p-6">
              <div className="flex items-center mb-3">
                <MessageCircle className="h-5 w-5 text-blue-600 mr-2" />
                <h3 className="font-medium text-blue-900">Still need help?</h3>
              </div>
              <p className="text-blue-800 text-sm mb-4">
                Can't find the answer you're looking for? Our support team is here to help.
              </p>
              <Button className="w-full bg-blue-600 hover:bg-blue-700">
                <Mail className="h-4 w-4 mr-2" />
                Contact Support
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Section - FAQ Accordion */}
        <div className="lg:col-span-3 space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">
            {selectedCategory === "All" ? "Frequently Asked Questions" : `${selectedCategory} Questions`}
          </h2>
          
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => (
              <Card key={index} className="overflow-hidden border-gray-200 transition-all hover:shadow-md">
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full flex justify-between items-center p-6 text-left"
                >
                  <span className="font-medium text-gray-900 pr-4">{faq.question}</span>
                  <span className="text-gray-500 flex-shrink-0">
                    {openIndex === index ? (
                      <ChevronUp className="h-5 w-5" />
                    ) : (
                      <ChevronDown className="h-5 w-5" />
                    )}
                  </span>
                </button>
                
                <AnimatePresence>
                  {openIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6 text-gray-600">{faq.answer}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            ))
          ) : (
            <div className="text-center py-12">
              <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="font-medium text-gray-900">No results found</h3>
              <p className="text-gray-600 mt-1">Try adjusting your search or filter to find what you're looking for.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}