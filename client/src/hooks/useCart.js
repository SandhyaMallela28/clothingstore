import { useSelector, useDispatch } from 'react-redux';
import { addToCart, removeFromCart, updateCartItem, fetchCart } from '../store/slices/cartSlice';
import { toggleCart } from '../store/slices/uiSlice';
import toast from 'react-hot-toast';

export default function useCart() {
  const dispatch = useDispatch();
  const { items, itemCount, loading } = useSelector((s) => s.cart);
  const cartOpen = useSelector((s) => s.ui.cartOpen);

  const add = async (productId, quantity = 1) => {
    const res = await dispatch(addToCart({ productId, quantity }));
    if (addToCart.fulfilled.match(res)) toast.success('Added to cart');
    return res;
  };

  const remove = (itemId) => dispatch(removeFromCart(itemId));
  const update = (itemId, quantity) => dispatch(updateCartItem({ itemId, quantity }));
  const refresh = () => dispatch(fetchCart());
  const openCart = () => dispatch(toggleCart());

  const isInCart = (productId) => items.some((i) => (i.product?._id || i.product) === productId);

  const subtotal = items.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);

  return { items, itemCount, loading, cartOpen, add, remove, update, refresh, openCart, isInCart, subtotal };
}
