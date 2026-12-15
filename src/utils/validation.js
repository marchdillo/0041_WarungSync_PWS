const z = require('zod');

/**
 * Skema validasi input menggunakan Zod.
 * Pesan error ditulis dalam Bahasa Indonesia.
 */

const registerSchema = z.object({
  full_name: z.string().min(2, 'Nama lengkap minimal 2 karakter'),
  username: z.string().min(4, 'Username minimal 4 karakter').max(30, 'Username maksimal 30 karakter').regex(/^[a-zA-Z0-9_]+$/, 'Username hanya boleh huruf, angka, dan garis bawah'),
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(8, 'Password minimal 8 karakter').regex(/^(?=.*[a-zA-Z])(?=.*[0-9]).+$/, 'Password harus mengandung huruf dan angka'),
  confirm_password: z.string()
}).refine((data) => data.password === data.confirm_password, {
  message: 'Konfirmasi password tidak sama dengan password',
  path: ['confirm_password']
});

const loginSchema = z.object({
  username: z.string().min(1, 'Username atau email wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi')
});

const userCreateSchema = z.object({
  full_name: z.string().min(2, 'Nama lengkap minimal 2 karakter'),
  username: z.string().min(4, 'Username minimal 4 karakter').max(30, 'Username maksimal 30 karakter').regex(/^[a-zA-Z0-9_]+$/, 'Username hanya boleh huruf, angka, dan garis bawah'),
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(8, 'Password minimal 8 karakter').regex(/^(?=.*[a-zA-Z])(?=.*[0-9]).+$/, 'Password harus mengandung huruf dan angka')
});

const userUpdateSchema = z.object({
  full_name: z.string().min(2, 'Nama lengkap minimal 2 karakter').optional(),
  email: z.string().email('Format email tidak valid').optional(),
  password: z.string().min(8, 'Password minimal 8 karakter').regex(/^(?=.*[a-zA-Z])(?=.*[0-9]).+$/, 'Password harus mengandung huruf dan angka').optional()
});

const categorySchema = z.object({
  name: z.string().min(2, 'Nama kategori minimal 2 karakter').max(50, 'Nama kategori maksimal 50 karakter'),
  description: z.string().max(255, 'Deskripsi maksimal 255 karakter').optional()
});

const supplierSchema = z.object({
  name: z.string().min(2, 'Nama supplier minimal 2 karakter').max(100, 'Nama supplier maksimal 100 karakter'),
  phone_number: z.string().min(8, 'Nomor telepon minimal 8 digit').max(15, 'Nomor telepon maksimal 15 digit').regex(/^[0-9+\-\s]+$/, 'Nomor telepon hanya boleh berupa angka dan simbol'),
  address: z.string().max(255, 'Alamat maksimal 255 karakter').optional(),
  notes: z.string().optional()
});

const productSchemaBase = z.object({
  category_id: z.coerce.string().regex(/^\d+$/, 'ID kategori harus berupa angka').refine((val) => parseInt(val) > 0, 'ID kategori harus lebih besar dari 0'),
  supplier_id: z.coerce.string().regex(/^\d+$/, 'ID supplier harus berupa angka').refine((val) => parseInt(val) > 0, 'ID supplier harus lebih besar dari 0').optional().or(z.literal('')),
  sku_code: z.string().min(1, 'Kode SKU wajib diisi').max(30, 'Kode SKU maksimal 30 karakter'),
  name: z.string().min(2, 'Nama barang minimal 2 karakter').max(100, 'Nama barang maksimal 100 karakter'),
  unit: z.enum(['pcs', 'dus', 'kg', 'liter'], { errorMap: () => ({ message: 'Satuan harus salah satu dari: pcs, dus, kg, liter' }) }),
  buy_price: z.coerce.string().regex(/^\d+(\.\d{1,2})?$/, 'Harga beli harus berupa angka tidak negatif').refine((val) => parseFloat(val) >= 0, 'Harga beli tidak boleh negatif'),
  sell_price: z.coerce.string().regex(/^\d+(\.\d{1,2})?$/, 'Harga jual harus berupa angka tidak negatif').refine((val) => parseFloat(val) >= 0, 'Harga jual tidak boleh negatif'),
  stock_qty: z.coerce.string().regex(/^\d+$/, 'Stok awal harus berupa bilangan bulat tidak negatif').refine((val) => parseInt(val) >= 0, 'Stok awal tidak boleh negatif'),
  min_stock: z.coerce.string().regex(/^\d+$/, 'Stok minimum harus berupa bilangan bulat tidak negatif').refine((val) => parseInt(val) >= 0, 'Stok minimum tidak boleh negatif')
});

const productSchema = productSchemaBase;

const transactionCreateSchema = z.object({
  product_id: z.coerce.string().regex(/^\d+$/, 'ID barang harus berupa angka').refine((val) => parseInt(val) > 0, 'ID barang harus lebih besar dari 0'),
  quantity: z.coerce.string().regex(/^\d+$/, 'Jumlah harus berupa bilangan bulat >= 1').refine((val) => parseInt(val) >= 1, 'Jumlah minimal 1'),
  transaction_type: z.enum(['IN', 'OUT']).optional(),
  supplier_id: z.coerce.string().regex(/^\d+$/, 'ID supplier harus berupa angka').refine((val) => parseInt(val) > 0, 'ID supplier harus lebih besar dari 0').optional().or(z.literal('')),
  unit_price: z.coerce.string().regex(/^\d+(\.\d{1,2})?$/, 'Harga beli per unit harus berupa angka tidak negatif').refine((val) => parseFloat(val) >= 0, 'Harga beli per unit tidak boleh negatif').optional().or(z.literal('')),
  notes: z.string().optional()
});

const transactionNotesSchema = z.object({
  notes: z.string().optional()
});

const reportQuerySchema = z.object({
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  transaction_type: z.enum(['IN', 'OUT']).optional()
});

module.exports = {
  registerSchema,
  loginSchema,
  userCreateSchema,
  userUpdateSchema,
  categorySchema,
  supplierSchema,
  productSchema,
  productSchemaBase,
  transactionCreateSchema,
  transactionNotesSchema,
  reportQuerySchema
};
