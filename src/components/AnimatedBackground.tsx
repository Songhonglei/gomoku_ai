import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

export default function AnimatedBackground() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* 远山背景 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2 }}
        className="absolute inset-0"
        style={{
          background: `linear-gradient(135deg, 
            #fbbf24 0%, #f59e0b 25%, #d97706 50%, #92400e 75%, #451a03 100%)`,
        }}
      >
        {/* 山峦层次 */}
        <div className="absolute inset-0">
          {/* 远山 */}
          <motion.div
            animate={{ 
              y: [0, -10, 0],
              opacity: [0.3, 0.5, 0.3]
            }}
            transition={{ 
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute bottom-0 left-0 right-0 h-1/3"
            style={{
              background: 'linear-gradient(to top, rgba(146, 64, 14, 0.8), transparent)',
              clipPath: 'polygon(0 100%, 20% 60%, 40% 80%, 60% 40%, 80% 70%, 100% 50%, 100% 100%)'
            }}
          />
          
          {/* 中山 */}
          <motion.div
            animate={{ 
              y: [0, -5, 0],
              opacity: [0.5, 0.7, 0.5]
            }}
            transition={{ 
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute bottom-0 left-0 right-0 h-1/2"
            style={{
              background: 'linear-gradient(to top, rgba(217, 119, 6, 0.9), transparent)',
              clipPath: 'polygon(0 100%, 15% 70%, 35% 50%, 55% 75%, 75% 45%, 90% 65%, 100% 40%, 100% 100%)'
            }}
          />
          
          {/* 近山 */}
          <motion.div
            animate={{ 
              y: [0, -3, 0],
              opacity: [0.7, 0.9, 0.7]
            }}
            transition={{ 
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute bottom-0 left-0 right-0 h-2/3"
            style={{
              background: 'linear-gradient(to top, rgba(245, 158, 11, 1), transparent)',
              clipPath: 'polygon(0 100%, 10% 80%, 30% 60%, 50% 85%, 70% 55%, 85% 75%, 100% 45%, 100% 100%)'
            }}
          />
        </div>
      </motion.div>

      {/* 云雾效果 */}
      <motion.div
        animate={{ 
          x: [-100, 100, -100],
          opacity: [0.1, 0.3, 0.1]
        }}
        transition={{ 
          duration: 20,
          repeat: Infinity,
          ease: "linear"
        }}
        className="absolute top-1/4 left-0 w-full h-32"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.3), transparent)',
          filter: 'blur(40px)'
        }}
      />
      
      <motion.div
        animate={{ 
          x: [100, -100, 100],
          opacity: [0.1, 0.2, 0.1]
        }}
        transition={{ 
          duration: 25,
          repeat: Infinity,
          ease: "linear"
        }}
        className="absolute top-1/3 right-0 w-full h-24"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.2), transparent)',
          filter: 'blur(30px)'
        }}
      />

      {/* 鼠标跟随光效 */}
      <motion.div
        className="absolute w-96 h-96 pointer-events-none"
        style={{
          left: mousePosition.x - 192,
          top: mousePosition.y - 192,
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)',
          filter: 'blur(40px)'
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      {/* 粒子效果 */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-white rounded-full opacity-30"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -20, 0],
            opacity: [0.3, 0.8, 0.3],
            scale: [1, 1.5, 1]
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: Math.random() * 2
          }}
        />
      ))}
    </div>
  )
}