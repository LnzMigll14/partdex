/**
 * Plain names wear quotes: "SHOPS", "ON" (CLAUDE.md, Principles: name things literally).
 * @param {{ children: React.ReactNode }} props
 */
export default function Quoted({ children }) {
  return (
    <>
      {'"'}
      {children}
      {'"'}
    </>
  );
}
