import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: {
    lav: { DEFAULT: "#A995CF", deep: "#8270AA", light: "#E9E0F5", soft: "#F4F0FA" },
    soft: "#FAF9FC", line: "#F3F2F6", ink: "#51495D", mute: "#91899A",
  }, boxShadow: { soft: "0 4px 24px rgba(130,112,170,0.10)" }, borderRadius: { xl2: "1.25rem" } } },
  plugins: [],
} satisfies Config;
