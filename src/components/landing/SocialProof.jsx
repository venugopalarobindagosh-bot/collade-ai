import { motion } from "framer-motion";

const STATS = [
  { emoji: "🎯", value: "12+", label: "AI career tools available" },
  { emoji: "📈", value: "40+", label: "students already enrolled" },
  { emoji: "💰", value: "150+", label: "countries in our degree finder" },
];

export default function SocialProof() {
  return (
    <section className="w-full py-12 px-4 bg-black border-t border-white/8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-white mb-2">
            Built for the Future
          </h2>
          <p className="text-white/40 text-base">Real data. Real tools. No fluff.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {STATS.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white/4 border border-white/10 rounded-2xl p-6 text-center"
            >
              <div className="text-4xl mb-3">{s.emoji}</div>
              <p className="text-4xl font-extrabold text-yellow-400 font-heading mb-1">{s.value}</p>
              <p className="text-base text-white/50 leading-snug">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}