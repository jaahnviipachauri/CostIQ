/**
 * Re-mounts on every visit to this route, so arriving here fades the page in once. Opacity only, and the content
 * is usable from the first frame; reduced motion and print skip it (see .page-enter in globals.css).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
