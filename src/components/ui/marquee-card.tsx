import { Star } from "lucide-react";

import { LiquidCard, CardContent, GlassFilter } from "@/components/ui/liquid-glass-card";
import { Marquee } from "@/components/ui/marquee";

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Product Manager",
    content:
      "This component library has transformed our development workflow. Highly recommended!",
    avatar:
      "https://cdn.21st.dev/assets/mirror/16/16565d5bddfd54609648485239f883989e96e41688e9f18b7ac4060c22353d90.jpg",
    rating: 5,
  },
  {
    name: "Mike Chen",
    role: "Frontend Developer",
    content:
      "Clean, modern, and incredibly easy to use. Perfect for our React projects.",
    avatar:
      "https://cdn.21st.dev/assets/mirror/16/16565d5bddfd54609648485239f883989e96e41688e9f18b7ac4060c22353d90.jpg",
    rating: 5,
  },
  {
    name: "Emily Davis",
    role: "UI Designer",
    content:
      "The design system is consistent and beautiful. Love the attention to detail.",
    avatar:
      "https://cdn.21st.dev/assets/mirror/16/16565d5bddfd54609648485239f883989e96e41688e9f18b7ac4060c22353d90.jpg",
    rating: 5,
  },
  {
    name: "Alex Rodriguez",
    role: "Tech Lead",
    content:
      "Excellent documentation and great community support. A must-have toolkit.",
    avatar:
      "https://cdn.21st.dev/assets/mirror/16/16565d5bddfd54609648485239f883989e96e41688e9f18b7ac4060c22353d90.jpg",
    rating: 5,
  },
];

export const Component = () => {
  return (
    <div>
      <GlassFilter />
      <Marquee pauseOnHover>
        {testimonials.map((testimonial, index) => (
          <LiquidCard
            key={index}
            includeFilter={false}
            className="mx-1 h-full w-80 rounded-3xl"
          >
            <CardContent className="p-6 py-0">
              <div className="mb-4 flex items-center space-x-3">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  className="h-10 w-10 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-semibold">{testimonial.name}</h4>
                  <p className="text-sm text-primary/60">{testimonial.role}</p>
                </div>
              </div>
              <p className="mb-3">{testimonial.content}</p>
              <div className="flex space-x-1">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-[#fff200] text-[#fff200]"
                  />
                ))}
              </div>
            </CardContent>
          </LiquidCard>
        ))}
      </Marquee>
    </div>
  );
};
