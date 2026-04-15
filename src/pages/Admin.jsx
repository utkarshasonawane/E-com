import { useState, useEffect } from "react";
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, orderBy, query } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Loader } from "../components/Loader";
import toast from "react-hot-toast";
import { Plus, Trash2, Upload, Image as ImageIcon, Package, ShoppingBag } from "lucide-react";

export const Admin = () => {
  const { userData, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("products"); // 'products' or 'orders'
  
  // Data States
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [uploadPercent, setUploadPercent] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!authLoading && userData?.role !== "admin") {
      toast.error("Unauthorized access");
      navigate("/");
    }
  }, [userData, authLoading, navigate]);

  const fetchData = async () => {
    try {
      // Fetch Products
      const productsSnap = await getDocs(collection(db, "products"));
      setProducts(productsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      
      // Fetch Orders
      const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
      const ordersSnap = await getDocs(q);
      setOrders(ordersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error fetching data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!title || !price || !imageFile) {
      toast.error("Please fill required fields (Title, Price, Image)");
      return;
    }

    setIsUploading(true);

    try {
      const storageRef = ref(storage, `products/${Date.now()}_${imageFile.name}`);
      const uploadTask = uploadBytesResumable(storageRef, imageFile);

      uploadTask.on(
        "state_changed",
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadPercent(progress);
        },
        (error) => {
          console.error("Upload error", error);
          toast.error("Error uploading image");
          setIsUploading(false);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          
          await addDoc(collection(db, "products"), {
            title,
            description,
            price: parseFloat(price),
            category,
            image: downloadURL,
            createdAt: new Date().toISOString()
          });

          toast.success("Product added successfully");
          setTitle("");
          setDescription("");
          setPrice("");
          setCategory("");
          setImageFile(null);
          setUploadPercent(0);
          setIsUploading(false);
          
          fetchData();
        }
      );
    } catch (error) {
      console.error(error);
      setIsUploading(false);
      toast.error("Failed to add product");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteDoc(doc(db, "products", id));
        toast.success("Product deleted");
        fetchData();
      } catch (error) {
        toast.error("Error deleting product");
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const orderRef = doc(db, "orders", orderId);
      await updateDoc(orderRef, { status: newStatus });
      toast.success("Order status updated");
      fetchData(); // refresh orders
    } catch (error) {
      console.error("Error updating status", error);
      toast.error("Failed to update status");
    }
  };

  if (authLoading || loading) return <Loader fullScreen />;
  if (userData?.role !== "admin") return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <h1 className="text-3xl font-extrabold text-gray-900">Admin Dashboard</h1>
        
        {/* Tab Navigation */}
        <div className="flex bg-gray-100 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab("products")}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'products' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
          >
            <ShoppingBag size={18} /> Products
          </button>
          <button 
            onClick={() => setActiveTab("orders")}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'orders' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
          >
            <Package size={18} /> Orders
          </button>
        </div>
      </div>

      {activeTab === "products" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Product Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Plus className="text-blue-600" /> Add New Product
              </h2>
              <form onSubmit={handleAddProduct} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input required type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-blue-600 focus:border-blue-600" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea required rows="3" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-blue-600 focus:border-blue-600"></textarea>
                </div>

                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                    <input required type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-blue-600 focus:border-blue-600" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <input required type="text" value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-blue-600 focus:border-blue-600" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product Image</label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-xl hover:border-gray-400 transition-colors">
                    <div className="space-y-1 text-center">
                      <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="flex text-sm text-gray-600 justify-center gap-1">
                        <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                          <span>Upload a file</span>
                          <input id="file-upload" type="file" required accept="image/*" className="sr-only" onChange={(e) => setImageFile(e.target.files[0])} />
                        </label>
                      </div>
                      <p className="text-xs text-gray-500">{imageFile ? imageFile.name : "PNG, JPG up to 5MB"}</p>
                    </div>
                  </div>
                </div>

                {isUploading && (
                  <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
                    <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${uploadPercent}%` }}></div>
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={isUploading}
                  className="w-full mt-4 flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {isUploading ? "Uploading..." : <><Upload size={18} /> Publish Product</>}
                </button>
              </form>
            </div>
          </div>

          {/* Product List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h2 className="text-xl font-bold text-gray-900">Manage Products</h2>
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">{products.length} Items</span>
              </div>
              
              <ul className="divide-y divide-gray-100">
                {products.map((product) => (
                  <li key={product.id} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <img src={product.image} alt={product.title} className="w-16 h-16 object-contain rounded-lg bg-white border border-gray-200 p-1" />
                      <div>
                        <h3 className="text-sm font-bold text-gray-900">{product.title}</h3>
                        <p className="text-sm text-gray-500">${product.price}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDelete(product.id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete product"
                    >
                      <Trash2 size={20} />
                    </button>
                  </li>
                ))}
                {products.length === 0 && (
                  <li className="p-8 text-center text-gray-500">No products found. Add some above.</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === "orders" && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h2 className="text-xl font-bold text-gray-900">Order Management</h2>
            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">{orders.length} Orders</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-gray-100 text-sm text-gray-500 uppercase tracking-wider">
                  <th className="p-4 font-medium">Order ID / Date</th>
                  <th className="p-4 font-medium">Customer Details</th>
                  <th className="p-4 font-medium">Amount</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4">
                      <div className="font-mono text-sm text-gray-900 font-medium mb-1">{order.id}</div>
                      <div className="text-xs text-gray-500">
                        {order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : 'New'}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-gray-900 font-medium">{order.shippingDetails?.name}</div>
                      <div className="text-xs text-gray-500 truncate max-w-[200px]">
                        {order.shippingDetails?.address}, {order.shippingDetails?.city}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm font-bold text-blue-600">${order.totalAmount?.toFixed(2)}</div>
                      <div className="text-xs text-gray-500">{order.items?.length} items</div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        order.status === 'Delivered' ? 'bg-green-100 text-green-800' : 
                        order.status === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' : 
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.status || 'Processing'}
                      </span>
                    </td>
                    <td className="p-4">
                      <select 
                        className="text-sm border border-gray-200 rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-blue-600 transition-all bg-white"
                        value={order.status || "Processing"}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                      >
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-gray-500">No orders have been placed yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
