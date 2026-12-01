import React from 'react'
import Navbar from '@/Components/Navbar'
import Hero from '@/Components/Hero'
import MovingBar from '@/Components/MovingBar'
import ProductShowcase from '@/Components/ProductShowcase'
import Features from '@/Components/Features'
import Reviews from '@/Components/Reviews'
import FAQ from '@/Components/FAQ'
import Footer from '@/Components/Footer'
function page() {
  return (
    <div>
      <Navbar />
      <Hero />
      <MovingBar />
      <ProductShowcase />
      <Features />
      <Reviews />
      <FAQ />
      <Footer />
    </div>
  )
}

export default page