import { useSelector, useDispatch } from 'react-redux';
import { toggleWishlist, fetchWishlist } from '../store/slices/wishlistSlice';
import { useCallback } from 'react';
import toast from 'react-hot-toast';

export default function useWishlist() {
  const dispatch = useDispatch();
  const { ids, loading } = useSelector((s) => s.wishlist);

  const isWishlisted = useCallback((productId) => ids.includes(productId), [ids]);

  const toggle = async (productId) => {
    const wasIn = isWishlisted(productId);
    const res = await dispatch(toggleWishlist(productId));
    if (toggleWishlist.fulfilled.match(res)) {
      toast.success(wasIn ? 'Removed from wishlist' : 'Added to wishlist');
    }
    return res;
  };

  const refresh = () => dispatch(fetchWishlist());

  return { ids, loading, isWishlisted, toggle, refresh };
}
