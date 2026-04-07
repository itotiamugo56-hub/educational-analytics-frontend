import { motion } from 'framer-motion';
import { 
  AcademicCapIcon, 
  ChartBarIcon, 
  BellAlertIcon,
  CloudArrowUpIcon,
  ShieldCheckIcon,
  UserGroupIcon 
} from '@heroicons/react/24/outline';

const features = [
  {
    icon: AcademicCapIcon,
    title: 'Student Analytics',
    description: 'Track individual student progress, identify strengths and weaknesses, and predict future performance.',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    icon: ChartBarIcon,
    title: 'Class Intelligence',
    description: 'See how your class performs as a whole, identify patterns, and target interventions.',
    color: 'from-emerald-500 to-teal-500'
  },
  {
    icon: BellAlertIcon,
    title: 'Smart Alerts',
    description: 'Get notified when students are at risk, excelling, or showing unusual patterns.',
    color: 'from-orange-500 to-red-500'
  },
  {
    icon: CloudArrowUpIcon,
    title: 'Easy Import',
    description: 'Upload any Excel or CSV file. Our AI automatically detects and maps your data.',
    color: 'from-purple-500 to-pink-500'
  },
  {
    icon: ShieldCheckIcon,
    title: 'Secure & Private',
    description: 'Enterprise-grade security with role-based access and data encryption.',
    color: 'from-indigo-500 to-purple-500'
  },
  {
    icon: UserGroupIcon,
    title: 'Parent Portal',
    description: 'Keep parents informed with real-time updates and progress reports.',
    color: 'from-rose-500 to-orange-500'
  }
];

export const FeaturesSection = () => {
  return (
    <section className="py-24 px-6 bg-surface-1">
      <div className="max-w-350 mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Everything you need to understand
            <span className="text-primary"> student success</span>
          </h2>
          <p className="text-text-secondary max-w-2xl mx-auto">
            Powerful analytics, intuitive dashboards, and actionable insights—all in one platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              className="group p-6 bg-background rounded-2xl border border-border hover:border-primary/50 transition-all hover:shadow-lg"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-text-secondary">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};