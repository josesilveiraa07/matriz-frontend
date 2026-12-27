/** A copy of the list with the item that has the same `uuid` as `updated` replaced by it. */
export function replaceByUuid<T extends { uuid: string }>(list: readonly T[], updated: T): T[] {
  return list.map((item) => (item.uuid === updated.uuid ? updated : item));
}
