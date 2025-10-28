import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { Link, useParams } from "react-router-dom";
import { assets } from "../assets/assets";
import ProductCard from "../components/ProductCard";

const ProductDetails = () => {
  const { products, navigate, currency, addToCart } = useAppContext();
  const { id } = useParams();

  const [relatedProducts, setRelatedProducts] = useState([]);
  const [thumbnail, setThumbnail] = useState(null);

  // Find product safely using _id
  const product = products.find((item) => item._id?.toString() === id?.toString());  

  // Set related products
  useEffect(() => {
    if (products.length > 0 && product) {
      const related = products
        .filter(
          (item) =>
            item.category === product.category && item._id !== product._id
        )
        .slice(0, 5);
      setRelatedProducts(related);
    }
  }, [products, product]);

  // Set default thumbnail
  useEffect(() => {
    if (product?.image?.length > 0) {
      setThumbnail(product.image[0]);
    } else {
      setThumbnail(null);
    }
  }, [product]);

  // Render fallback if product not found
  if (!product) {
    return (
      <div className="mt-12 text-center text-gray-500">
        Product not found.
      </div>
    );
  }

  return (
    <div className="mt-12 px-4 md:px-8">
      {/* Breadcrumb */}
      <p>
        <Link to="/">Home</Link> /{" "}
        <Link to="/products">Products</Link> /{" "}
        <Link to={`/products/${product.category?.toLowerCase()}`}>
          {product.category}
        </Link>{" "}
        / <span className="text-primary">{product.name}</span>
      </p>

      <div className="flex flex-col md:flex-row gap-12 mt-6">
        {/* Left: Images */}
        <div className="flex gap-4">
          {/* Thumbnails */}
          <div className="flex flex-col gap-3">
            {product.image?.map((image, index) => (
              <div
                key={index}
                onClick={() => setThumbnail(image)}
                className="border w-20 h-20 border-gray-300 rounded overflow-hidden cursor-pointer"
              >
                <img
                  src={image}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>

          {/* Main Image */}
          <div className="border border-gray-300 w-96 h-96 rounded overflow-hidden">
            {thumbnail ? (
              <img
                src={thumbnail}
                alt="Selected product"
                className="w-full h-full object-cover"
              />
            ) : (
              <p className="p-4 text-gray-500 text-center">
                No image available
              </p>
            )}
          </div>
        </div>

        {/* Right: Product Info */}
        <div className="text-sm w-full md:w-1/2">
          <h1 className="text-3xl font-medium">{product.name}</h1>

          <div className="flex items-center gap-1 mt-2">
            {Array(5)
              .fill("")
              .map((_, i) => (
                <img
                  key={i}
                  src={i < 4 ? assets.star_icon : assets.star_dull_icon}
                  alt="Star"
                  className="w-4 h-4"
                />
              ))}
            <span className="ml-2 text-sm text-gray-600">(4)</span>
          </div>

          <div className="mt-6">
            <p className="text-gray-500/70 line-through">
              MRP: {currency}
              {product.price}
            </p>
            <p className="text-2xl font-medium">
              Offer Price: {currency}
              {product.offerPrice}
            </p>
            <span className="text-gray-500/70">
              (Inclusive of all taxes)
            </span>
          </div>

          <p className="text-base font-medium mt-6">About Product</p>
          <ul className="list-disc ml-4 text-gray-500/70">
            {product.description?.map((desc, index) => (
              <li key={index}>{desc}</li>
            ))}
          </ul>

          <div className="flex items-center mt-8 gap-4 text-base">
            <button
              onClick={() => addToCart(product._id)}
              className="w-full py-3.5 font-medium bg-gray-100 text-gray-800/80 hover:bg-gray-200 transition"
            >
              Add to Cart
            </button>
            <button
              onClick={() => {
                addToCart(product._id);
                navigate("/cart");
              }}
              className="w-full py-3.5 font-medium bg-primary text-white hover:bg-primary-dull transition"
            >
              Buy now
            </button>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <div className="flex flex-col items-center mt-20">
        <div className="flex flex-col items-center w-max">
          <p className="text-3xl font-medium">Related Products</p>
          <div className="w-20 h-0.5 bg-primary rounded-full mt-2"></div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-6 mt-10 w-full">
          {relatedProducts.filter((product)=> product.inStock).map((product, index) => (
            <ProductCard key={index} product={product} /> 
          ))}
        </div>
        <button onClick={()=> {navigate("/products"); scrollTo(0,0)}} className="mx-auto cursor-pointer px-12 my-16 py-2.5 border rounded text-primary hover:bg-primary/10 transition" >See More</button>
      </div>
    </div>
  );
};

export default ProductDetails;
