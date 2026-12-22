export const Path = (p) => <path {...p} />;
export default ({ children, ...p }) => <svg {...p}>{children}</svg>;
