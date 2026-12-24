"use client";

import { ItemForm } from "./item-form";
import { ItemLoader } from "./item-loader";

export function ItemEditor({ id }: { id: string }) {
  return (
    <ItemLoader id={id}>
      {(login) => (
        <div className="flex flex-col gap-4 lg:max-w-[480px]">
          <h1 className="text-2xl font-semibold">Edit login</h1>
          <ItemForm saved={{ id, ...login }} />
        </div>
      )}
    </ItemLoader>
  );
}
