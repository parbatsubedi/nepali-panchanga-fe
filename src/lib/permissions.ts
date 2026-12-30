import { createApi } from "./secure/api";
import { rememberSignedIn } from "./signed-in";

export type Permission = "official:upload" | "roles:manage" | "activity:read";

/** What the account may do now, asked of the API each time, and noted for the header. */
export async function fetchPermissions(username: string, token: string): Promise<Permission[]> {
  const { permissions } = await createApi("/calling", token).get<{ permissions: Permission[] }>("/me");
  rememberSignedIn(username, permissions.length > 0);
  return permissions;
}
