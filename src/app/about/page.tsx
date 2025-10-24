  "use client";

  import Image from "next/image"; // ✅ import added
  import { motion } from "framer-motion";
  import { Card, CardContent } from "@/components/ui/card";
  import { Separator } from "@/components/ui/separator";
  import { Header } from "@/components/shared/Header";
  import { Footer } from "@/components/shared/Footer";
  import Link from "next/link";
  import { Button } from "@/components/ui/button";

  const team = [
    { name: "Keshvam", role: "Team Member" },
    { name: "Hardish Singh", role: "Team Member" },
    { name: "Vansh Sharma", role: "Team Member" },
    { name: "Arunakshi", role: "Team Member" },
    { name: "Sidharth", role: "Team Member" },
    { name: "Abhay", role: "Team Member" },
  ];

  export default function AboutPage() {
    return (
      
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white text-gray-800 relative overflow-hidden">
        <Header />
        {/* Hero Section */}
        <section className="relative w-full py-24 flex flex-col items-center justify-center text-center overflow-hidden">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            viewport={{ once: true }}
          >
            <h1 className="text-4xl md:text-6xl text-blue-800  font-bold mb-6">
              Building Smarter Classrooms with Technology
            </h1>
            <p className="text-lg md:text-xl text-black max-w-2xl mx-auto">
              SmartClassRoom Manager is designed to revolutionize the way learning
              happens by creating a seamless bridge between students and teachers.
              Our platform simplifies classroom management, automates routine
              tasks, and fosters a smarter, more connected learning environment —
              making education not just easier, but more impactful.
            </p>
          </motion.div>

          {/* Subtle Animated Background */}
          <motion.div
            className="absolute inset-0   pointer-events-none"
            animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          />

          {/* Background Shape */}
          <div className="absolute top-10 right-10 w-48 h-48 opacity-5 pointer-events-none">
            <div className="w-full h-full bg-blue-200 rounded-full"></div>
          </div>
        </section>

        <Separator className="my-12 relative z-10" />

        {/* Mission Section */}
        <section className="container mx-auto px-4 py-16 relative">
          <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
            {/* Left: Mission Text */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                Our mission is to redefine the future of education by creating the{" "}
                <span className="font-semibold text-blue-700">
                  SmartClassRoom Manager
                </span>
                , an intelligent platform that empowers both students and
                teachers. We believe technology should remove barriers, not create
                them — which is why we focus on building tools that simplify
                everyday classroom tasks, enhance communication, and provide
                seamless organization. With SmartClassRoom Manager, students gain
                easier access to learning, while teachers can focus on what truly
                matters: inspiring minds and shaping futures.
              </p>
            </motion.div>

            {/* Right: Mission Image */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 1 }}
              viewport={{ once: true }}
              className="flex justify-center"
            >
              <Image
                src="/dashboard-pre.png" // ✅ put in /public folder
                alt="Mission Illustration"
                width={500}
                height={400}
                className="rounded-2xl shadow-lg object-cover"
              />
            </motion.div>
          </div>

          {/* Background Shape */}
          <div className="absolute -right-20 top-1/2 transform -translate-y-1/2 w-64 h-64 opacity-5 pointer-events-none">
            <div className="w-full h-full bg-purple-200 rounded-lg -rotate-45"></div>
          </div>
        </section>

        <Separator className="my-12 relative z-10" />

        {/* Team Section */}
        <section className="container mx-auto px-4 py-16 relative">
          <motion.h2
            className="text-3xl font-bold text-center mb-12 relative z-10 "
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            viewport={{ once: true }}
          >
            Meet the Team
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            {team.map((member, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: idx * 0.2 }}
                viewport={{ once: true }}
              >
                <Card className="shadow-lg hover:shadow-xl transition rounded-2xl">
                  <CardContent className="p-6 text-center">
                    <div className="w-24 h-24 rounded-full mx-auto mb-4 bg-gradient-to-br from-blue-200 to-blue-400 flex items-center justify-center text-white font-bold text-xl">
                      {member.name.charAt(0)}
                    </div>
                    <h3 className="text-xl font-semibold">{member.name}</h3>
                    <p className="text-gray-600">{member.role}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Background Shape */}
          <div className="absolute -bottom-20 -right-20 w-80 h-80 opacity-5 pointer-events-none">
            <div className="w-full h-full bg-pink-200 rounded-full"></div>
          </div>
        </section>
        <div className="text-center mb-2">
          <Link href={"/features"}>
          <Button
            size="lg"
            variant="secondary"
            className=" text-white hover:bg-gray-600 text-center bg-blue-600"
          >
            learn about features
          </Button>
        </Link>
        </div>

        <Footer />
      </div>
    );
  }
