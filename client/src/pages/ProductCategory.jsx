import React from 'react';
import { useAppContext } from '../context/AppContext';
import { useParams } from 'react-router-dom';
import { categories } from '../assets/assets';
import ProductCard from '../components/ProductCard';

const ProductCategory = () => {
  const { products } = useAppContext();
  const { category } = useParams();

  // Find the category details (for header)
  const searchCategory = categories.find(
    (item) => item.path.toLowerCase() === category?.toLowerCase()
  );

  // Filter products by category (case-insensitive)
  const filteredProducts = products.filter(
    (product) => product.category?.toLowerCase() === category?.toLowerCase()
  );

  return (
    <div className="mt-16 px-4 md:px-8">
      {/* Category Header */}
      {searchCategory && (
        <div className="flex flex-col items-start mb-6">
          <p className="text-2xl md:text-3xl font-semibold uppercase">
            {searchCategory.text}
          </p>
          <div className="w-16 h-1 bg-primary rounded-full mt-1"></div>
        </div>
      )}

      {/* Products Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center h-[60vh]">
          <p className="text-2xl font-medium text-primary">
            No products found in this category.
          </p>
        </div>
      )}
    </div>
  );
};

export default ProductCategory;
