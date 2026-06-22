import React from 'react';

/**
 * Componente base de esqueleto animado.
 */
export const SkeletonBase = ({ className = "" }) => (
  <div className={`bg-gray-100 animate-pulse rounded-md ${className}`}></div>
);

/**
 * Esqueleto para una tarjeta de producto (ProductCard).
 */
export const CardSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl p-4 border border-[#FFE7F0] flex flex-col gap-3 shadow-xs">
      <SkeletonBase className="aspect-square w-full rounded-xl" />
      <SkeletonBase className="h-4 w-1/3" />
      <SkeletonBase className="h-6 w-3/4" />
      <SkeletonBase className="h-3 w-5/6" />
      <SkeletonBase className="h-3 w-4/5" />
      <div className="flex justify-between items-center mt-3 pt-3 border-t border-[#FFE7F0]">
        <SkeletonBase className="h-6 w-1/3" />
        <SkeletonBase className="h-8 w-8 rounded-full" />
      </div>
    </div>
  );
};

/**
 * Esqueleto para la página de detalle de producto.
 */
export const DetailSkeleton = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-white border border-[#FFE7F0] p-6 md:p-10 rounded-3xl animate-pulse">
      <SkeletonBase className="aspect-square w-full rounded-2xl" />
      <div className="flex flex-col gap-6 justify-between py-2">
        <div className="space-y-4">
          <SkeletonBase className="h-4 w-1/4" />
          <SkeletonBase className="h-10 w-3/4" />
          <SkeletonBase className="h-5 w-1/3" />
          <SkeletonBase className="h-8 w-1/3" />
          <div className="border-t border-b border-[#FFE7F0] py-6 space-y-2">
            <SkeletonBase className="h-4 w-full" />
            <SkeletonBase className="h-4 w-full" />
            <SkeletonBase className="h-4 w-5/6" />
          </div>
        </div>
        <div className="space-y-4">
          <SkeletonBase className="h-10 w-1/2" />
          <div className="flex gap-4">
            <SkeletonBase className="h-12 flex-grow rounded-full" />
            <SkeletonBase className="h-12 w-14 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Esqueleto para la cuadrícula del catálogo.
 */
export const CatalogSkeleton = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
      {[...Array(count)].map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
};
