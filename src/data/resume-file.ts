/**
 * Public name of the resume PDF. The year is the build year, so the file name stays current.
 * Every Resume button uses resumeHref. The PDF is built in src/pages/[file].pdf.ts.
 */
export const resumeSlug = `Nate-Jones-1stAC-Resume-${new Date().getFullYear()}`;
export const resumeHref = `/${resumeSlug}.pdf`;
