"use client";

import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Linkedin, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 text-gray-800">
      <Header/>
      <div className="container mx-auto px-4 py-16 text-center">
        <motion.h1
          className="text-4xl md:text-5xl font-bold mb-6 text-blue-800"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          Get In Touch With Us
        </motion.h1>
        <motion.p
          className="text-xl text-gray-600 max-w-2xl mx-auto mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          Have questions about our Smart Classroom & Timetable Scheduler? We'd
          love to hear from you.
        </motion.p>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <Card className="shadow-lg border-blue-100">
              <CardHeader>
                <CardTitle className="text-2xl text-blue-800">
                  Send us a message
                </CardTitle>
                <CardDescription>
                  Fill out the form and our team will get back to you within 24
                  hours.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Your Name</Label>
                      <Input id="name" placeholder="Enter your name" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" placeholder="What is this regarding?" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">Your Message</Label>
                    <Textarea
                      id="message"
                      placeholder="Type your message here..."
                      className="min-h-32"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    Send Message
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          {/* Contact Information */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            {/* Contact Details */}
            <Card className="shadow-lg border-blue-100">
              <CardHeader>
                <CardTitle className="text-2xl text-blue-800">
                  Contact Information
                </CardTitle>
                <CardDescription>
                  Reach out to us through any of these channels
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-4">
                  <div className="bg-blue-100 p-2 rounded-full">
                    <Mail className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Email Us</h3>
                    <p className="text-gray-600">sharmakeshvam96@gmail.com</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-blue-100 p-2 rounded-full">
                    <Phone className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Call Us</h3>
                    <p className="text-gray-600">+91 12345-67890</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-blue-100 p-2 rounded-full">
                    <MapPin className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Visit Us</h3>
                    <p className="text-gray-600">
                     Jammuhkjdjjwe
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Social Media */}
            <Card className="shadow-lg border-blue-100">
              <CardHeader>
                <CardTitle className="text-2xl text-blue-800">
                  Follow Us
                </CardTitle>
                <CardDescription>
                  Connect with us on social media for updates and news
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button className="flex-1 bg-[#0077B5] hover:bg-[#00669A]">
                    <Linkedin className="mr-2 h-5 w-5" />
                    LinkedIn
                  </Button>
                  <Button className="flex-1 bg-gradient-to-r from-[#fdf497] via-[#fd5949] to-[#d6249f] hover:opacity-90 text-white">
                    <Instagram className="mr-2 h-5 w-5" />
                    Instagram
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* FAQ */}
            <Card className="shadow-lg border-blue-100">
              <CardHeader>
                <CardTitle className="text-2xl text-blue-800">
                  Common Questions
                </CardTitle>
                <CardDescription>
                  Quick answers to frequently asked questions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold">How do I request a demo?</h3>
                  <p className="text-gray-600 text-sm">
                    Fill out the contact form and mention you'd like a demo. Our
                    team will schedule a personalized walkthrough.
                  </p>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold">
                    What's the implementation process?
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Typically takes 2-4 weeks depending on institution size. We
                    handle data migration and staff training.
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Team Section */}
      <div className="bg-white py-16">
        <div className="container mx-auto px-4">
          <motion.h2
            className="text-3xl font-bold text-center mb-12 text-blue-800"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            Our Team
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Keshvam Sharma",
                role: "Team Member",
                linkedin:
                  "https://www.linkedin.com/in/keshvam-sharma-1a9493235/",
                instagram: "https://www.instagram.com/keshvam033/",
              },
              {
                name: "Hardish Singh",
                role: "Team Member",
                linkedin:
                  "https://www.linkedin.com/in/hardish-singh?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app ",
                instagram: "https://www.instagram.com/its_hardish_rajput/",
              },
              {
                name: "Vansh Sharma",
                role: "Team Member",
                linkedin:
                  "https://www.linkedin.com/in/shavansh?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app ",
                instagram: "https://www.instagram.com/t.vansh_sharma/",
              },
            ].map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="text-center p-6 hover:shadow-lg transition-shadow">
                  <div className="w-20 h-20 rounded-full mx-auto mb-4 bg-gradient-to-br from-blue-200 to-blue-400 flex items-center justify-center text-white font-bold text-2xl">
                    {member.name.charAt(0)}
                  </div>
                  <h3 className="text-xl font-semibold">{member.name}</h3>
                  <p className="text-gray-600 mb-4">{member.role}</p>
                  <div className="flex justify-center space-x-2">
                    <Button variant="outline" size="sm" asChild>
                      <a href={member.linkedin} className="flex items-center">
                        <Linkedin className="h-4 w-4 mr-1 text-[#0077B5]" />
                        LinkedIn
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <a href={member.instagram} className="flex items-center">
                        <Instagram className="h-4 w-4 mr-1 text-[#E1306C]" />
                        Instagram
                      </a>
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-blue-800 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <motion.h2
            className="text-3xl font-bold mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            Ready to Transform Your Institution?
          </motion.h2>
          <motion.p
            className="text-xl mb-8 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            viewport={{ once: true }}
          >
            Schedule a demo today and see how our platform can streamline your
            operations.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button
              size="lg"
              className="bg-white text-blue-800 hover:bg-gray-100"
            >
              Request a Demo
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-blue-700 border-white hover:bg-blue-700"
            >
              Contact Sales
            </Button>
          </motion.div>
        </div>
      </div>
      <Footer/>
    </div>
  );
}
