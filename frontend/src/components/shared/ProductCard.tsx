import type { Product } from "@/interfaces/product";
import { Link } from "react-router-dom";
import { imageUrl } from "@/utils/envReader";
import { formatCurrency } from "@/utils/currencyFormatter";

export const ProductCard = ({ item }: { item: Product }) => {
  return (
    <Link to={`/product/${item._id}`} className="item">
      <div className="gambar mb-2">
        <div className="content flex flex-col">
          {item.tags.some((tag) => tag.name === "Favorit") && (
            <div className="flex justify-end">
              <div className="fav">
                <p>Favorite</p>
              </div>
            </div>
          )}
        </div>
        <img src={imageUrl(item.image_url)} alt={item.name} />
      </div>
      <p className="nama">{item.name}</p>
      <p className="harga">{formatCurrency(item.price)}</p>
    </Link>
  );
};
