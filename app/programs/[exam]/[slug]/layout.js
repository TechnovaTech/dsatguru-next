import { notFound } from 'next/navigation'

// Every real program address is redirected to its own page in next.config.js, so
// anything that reaches this route does not exist. Answer with a real 404: the
// page itself would say "Program Not Found" with a 200, which Google indexes.
export default function ProgramLayout() {
  notFound()
}
