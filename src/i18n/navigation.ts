import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** Link and usePathname that keep the reader's language; paths are written without it. */
export const { Link, usePathname } = createNavigation(routing);
