/**
 * Le mode démo s'active par `?demo=1`, placé avant ou après le `#` du routeur en mode hash :
 * `/?demo=1#/` comme `/#/?demo=1` ou `/#/album?demo=1`.
 */
export function urlActiveDemo(search: string, hash: string): boolean {
  const depuisSearch = new URLSearchParams(search).get("demo");
  const indexQuestion = hash.indexOf("?");
  const depuisHash = indexQuestion >= 0 ? new URLSearchParams(hash.slice(indexQuestion + 1)).get("demo") : null;
  return depuisSearch === "1" || depuisHash === "1";
}
