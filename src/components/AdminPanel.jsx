import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Pencil, Trash2, ImagePlus, Lock } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const BUCKET_NAME = 'menu-images';

const EMPTY_FORM = {
    id: '',
    categoryId: 'entradas',
    name: '',
    kichwaName: '',
    description: '',
    price: '',
    secondaryPrice: '',
    image: '',
};

const extractStoragePathFromUrl = (url) => {
    if (!url || !url.includes(`/storage/v1/object/public/${BUCKET_NAME}/`)) {
        return null;
    }
    const parts = url.split(`/storage/v1/object/public/${BUCKET_NAME}/`);
    return parts[1] ? decodeURIComponent(parts[1].split('?')[0]) : null;
};

export default function AdminPanel({
    isOpen,
    onClose,
    categories,
    items,
    onSaveItem,
    onDeleteItem,
}) {
    const ADMIN_USER = 'admin@cactus.ec';
    const ADMIN_PASS = 'cactus2026';

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [authError, setAuthError] = useState('');

    const [form, setForm] = useState(EMPTY_FORM);
    const [editingId, setEditingId] = useState(null);
    const [pendingBlob, setPendingBlob] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [formError, setFormError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const formRef = useRef(null);

    useEffect(() => {
        if (!isOpen) {
            setForm(EMPTY_FORM);
            setEditingId(null);
            setPendingBlob(null);
            setPreviewUrl('');
            setFormError('');
            setIsSubmitting(false);
            setDeletingId(null);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleLogin = (e) => {
        e.preventDefault();
        if (email.trim() === ADMIN_USER && password === ADMIN_PASS) {
            setIsAuthenticated(true);
            setAuthError('');
        } else {
            setAuthError('Credenciales incorrectas.');
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setFormError('Selecciona un archivo de imagen válido (JPG, PNG, WEBP).');
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const MAX_WIDTH = 800;
                let width = img.width;
                let height = img.height;

                if (width > MAX_WIDTH) {
                    height = Math.round((height * MAX_WIDTH) / width);
                    width = MAX_WIDTH;
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                canvas.toBlob(
                    (blob) => {
                        if (!blob) {
                            setFormError('No se pudo comprimir la imagen a WebP.');
                            return;
                        }
                        setPendingBlob(blob);
                        setPreviewUrl(URL.createObjectURL(blob));
                        setFormError('');
                    },
                    'image/webp',
                    0.8
                );
            };
            img.src = String(event.target?.result || '');
        };
        reader.readAsDataURL(file);
    };

    const handleEditClick = (item) => {
        setEditingId(item.id);
        setPendingBlob(null);
        setPreviewUrl('');
        setForm({
            id: item.id,
            categoryId: item.categoryId || item.category_id || 'entradas',
            name: item.name || '',
            kichwaName: item.kichwaName ?? item.kichwa_name ?? '',
            description: item.description || '',
            price: item.price !== undefined ? String(item.price) : '',
            secondaryPrice:
                typeof item.secondaryPrice === 'number'
                    ? String(item.secondaryPrice)
                    : item.secondary_price !== null && item.secondary_price !== undefined
                        ? String(item.secondary_price)
                        : '',
            image: item.image || '',
        });
        setFormError('');

        setTimeout(() => {
            formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
    };

    const uploadWebpImage = async (blob, itemId) => {
        const safeName = (form.name || 'plato')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');

        const filePath = `${itemId}/${safeName}-${Date.now()}.webp`;

        const { error: uploadError } = await supabase.storage
            .from(BUCKET_NAME)
            .upload(filePath, blob, {
                contentType: 'image/webp',
                cacheControl: '3600',
                upsert: true,
            });

        if (uploadError) {
            throw new Error(`Error subiendo imagen: ${uploadError.message}`);
        }

        const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
        return data.publicUrl;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const parsedPrice = parseFloat(form.price);
        if (!form.name.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
            setFormError('Ingresa el nombre del plato y un precio válido mayor a 0.');
            return;
        }

        setIsSubmitting(true);
        setFormError('');

        try {
            const recordId = editingId || `item-${Date.now()}`;
            let imageUrl = form.image.trim();

            if (pendingBlob) {
                const previousPath = extractStoragePathFromUrl(imageUrl);
                imageUrl = await uploadWebpImage(pendingBlob, recordId);
                if (previousPath) {
                    await supabase.storage.from(BUCKET_NAME).remove([previousPath]);
                }
            }

            const parsedSec =
                form.secondaryPrice.trim() !== '' ? parseFloat(form.secondaryPrice) : null;
            const secondaryVal =
                parsedSec !== null && !Number.isNaN(parsedSec) ? parsedSec : null;

            const dbPayload = {
                id: recordId,
                category_id: form.categoryId,
                name: form.name.trim(),
                kichwa_name: form.kichwaName.trim() || null,
                description: form.description.trim() || null,
                price: parsedPrice,
                secondary_price: secondaryVal,
                image: imageUrl || null,
            };

            const { data, error } = editingId
                ? await supabase
                    .from('menu_items')
                    .update(dbPayload)
                    .eq('id', editingId)
                    .select()
                    .single()
                : await supabase.from('menu_items').insert(dbPayload).select().single();

            if (error) {
                throw new Error(`Error guardando plato: ${error.message}`);
            }

            onSaveItem(data || dbPayload, Boolean(editingId));
            setForm(EMPTY_FORM);
            setEditingId(null);
            setPendingBlob(null);
            setPreviewUrl('');
        } catch (err) {
            setFormError(err.message || 'No se pudo guardar el plato.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteClick = async (item) => {
        setDeletingId(item.id);
        setFormError('');

        try {
            const { error } = await supabase.from('menu_items').delete().eq('id', item.id);
            if (error) {
                throw new Error(`Error eliminando plato: ${error.message}`);
            }

            const storagePath = extractStoragePathFromUrl(item.image);
            if (storagePath) {
                await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
            }

            onDeleteItem(item.id);
            if (editingId === item.id) {
                setEditingId(null);
                setForm(EMPTY_FORM);
                setPendingBlob(null);
                setPreviewUrl('');
            }
        } catch (err) {
            setFormError(err.message || 'No se pudo eliminar el plato.');
        } finally {
            setDeletingId(null);
        }
    };

    const displayedImage = previewUrl || form.image;

    return (
        <div className="fixed inset-0 z-50 bg-[#1E2124]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
            <div className="w-full max-w-4xl rounded-3xl bg-white text-[#1E2124] border border-[#D5D7DC] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
                <div className="px-5 py-4 bg-[#1E2124] text-[#F7F8FA] flex items-center justify-between border-b border-[#4A525D]">
                    <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-[#C8B9A6]" />
                        <h2 className="font-serif text-xl font-bold text-[#EAD2AC]">
                            Panel de Administración · Menú
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-xl hover:bg-[#2B3036] text-[#D5D7DC] cursor-pointer"
                        aria-label="Cerrar panel"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-5 overflow-y-auto space-y-6">
                    {!isAuthenticated ? (
                        <form onSubmit={handleLogin} className="max-w-sm mx-auto py-6 space-y-4">
                            <p className="text-xs sm:text-sm text-[#4A525D] text-center">
                                Inicia sesión para agregar, editar o cambiar imágenes de los platos.
                            </p>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Correo</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="admin@cactus.ec"
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-[#D5D7DC] text-sm"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Contraseña</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-[#D5D7DC] text-sm"
                                    required
                                />
                            </div>
                            {authError && (
                                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                                    {authError}
                                </p>
                            )}
                            <button
                                type="submit"
                                className="w-full py-2.5 rounded-xl bg-[#1E2124] hover:bg-[#4A525D] text-[#F7F8FA] font-bold text-sm cursor-pointer"
                            >
                                Ingresar
                            </button>
                        </form>
                    ) : (
                        <>
                            <form
                                ref={formRef}
                                onSubmit={handleSubmit}
                                className="rounded-2xl bg-[#F7F8FA] border border-[#D5D7DC] p-4 space-y-4 scroll-mt-4"
                            >
                                <div className="flex items-center justify-between">
                                    <h3 className="font-serif text-lg font-bold">
                                        {editingId ? 'Editar plato' : 'Agregar nuevo plato'}
                                    </h3>
                                    {editingId && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingId(null);
                                                setForm(EMPTY_FORM);
                                                setPendingBlob(null);
                                                setPreviewUrl('');
                                            }}
                                            className="text-xs underline text-[#4A525D] cursor-pointer"
                                        >
                                            Cancelar edición
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold mb-1">Categoría *</label>
                                        <select
                                            value={form.categoryId}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, categoryId: e.target.value }))
                                            }
                                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#D5D7DC] text-xs sm:text-sm"
                                        >
                                            {categories.map((cat) => (
                                                <option key={cat.id} value={cat.id}>
                                                    {cat.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold mb-1">Nombre *</label>
                                        <input
                                            type="text"
                                            value={form.name}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, name: e.target.value }))
                                            }
                                            placeholder="Ej. Cuy con papas"
                                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#D5D7DC] text-xs sm:text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold mb-1">
                                            Precio (USD) *
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={form.price}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, price: e.target.value }))
                                            }
                                            placeholder="15.00"
                                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#D5D7DC] text-xs sm:text-sm"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold mb-1">
                                            Nombre en Kichwa (opcional)
                                        </label>
                                        <input
                                            type="text"
                                            value={form.kichwaName}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, kichwaName: e.target.value }))
                                            }
                                            placeholder="Ej. Kuy mikuna"
                                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#D5D7DC] text-xs sm:text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold mb-1">
                                            Precio botella / secundario (opcional)
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={form.secondaryPrice}
                                            onChange={(e) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    secondaryPrice: e.target.value,
                                                }))
                                            }
                                            placeholder="Ej. 25.00"
                                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#D5D7DC] text-xs sm:text-sm"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold mb-1">Descripción</label>
                                    <textarea
                                        rows={2}
                                        value={form.description}
                                        onChange={(e) =>
                                            setForm((prev) => ({ ...prev, description: e.target.value }))
                                        }
                                        placeholder="Ingredientes o detalles del plato..."
                                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#D5D7DC] text-xs sm:text-sm resize-none"
                                    />
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-[#D5D7DC]/40 border border-[#D5D7DC] text-xs font-semibold cursor-pointer">
                                        <ImagePlus className="w-4 h-4 text-[#4A525D]" />
                                        <span>Subir imagen</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileChange}
                                            className="hidden"
                                        />
                                    </label>

                                    <input
                                        type="text"
                                        value={form.image}
                                        onChange={(e) => {
                                            setPendingBlob(null);
                                            setPreviewUrl('');
                                            setForm((prev) => ({ ...prev, image: e.target.value }));
                                        }}
                                        placeholder="O pega ruta/URL (ej. /ancestral/cuy1.webp)"
                                        className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#D5D7DC] text-xs"
                                    />

                                    {displayedImage && (
                                        <img
                                            src={displayedImage}
                                            alt="Vista previa"
                                            className="w-12 h-12 rounded-xl object-cover border border-[#D5D7DC] shrink-0"
                                        />
                                    )}
                                </div>

                                {formError && (
                                    <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                                        {formError}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E2124] hover:bg-[#4A525D] disabled:opacity-60 text-[#F7F8FA] font-bold text-xs sm:text-sm cursor-pointer"
                                >
                                    <Plus className="w-4 h-4 text-[#C8B9A6]" />
                                    <span>
                                        {isSubmitting
                                            ? 'Guardando...'
                                            : editingId
                                                ? 'Guardar cambios'
                                                : 'Agregar al menú'}
                                    </span>
                                </button>
                            </form>

                            <div className="space-y-2">
                                <h3 className="font-serif text-base font-bold">
                                    Platos actuales ({items.length})
                                </h3>
                                <div className="divide-y divide-[#D5D7DC] border border-[#D5D7DC] rounded-2xl overflow-hidden">
                                    {items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="px-4 py-2.5 bg-white flex items-center justify-between gap-3"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                {item.image ? (
                                                    <img
                                                        src={item.image}
                                                        alt={item.name}
                                                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-[#D5D7DC]"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-lg bg-[#F7F8FA] border border-dashed border-[#D5D7DC] flex items-center justify-center text-[10px] text-[#A0A5AF] shrink-0">
                                                        Sin foto
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <p className="text-xs sm:text-sm font-bold truncate">
                                                        {item.name}
                                                    </p>
                                                    <p className="text-[11px] text-[#4A525D]">
                                                        {item.categoryId || item.category_id} · ${Number(item.price).toFixed(2)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => handleEditClick(item)}
                                                    className="p-2 rounded-lg bg-[#F7F8FA] hover:bg-[#D5D7DC] text-[#1E2124] cursor-pointer"
                                                    title="Editar"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={deletingId === item.id}
                                                    onClick={() => handleDeleteClick(item)}
                                                    className="p-2 rounded-lg bg-[#F7F8FA] hover:bg-red-100 disabled:opacity-60 text-red-700 cursor-pointer"
                                                    title="Eliminar"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}