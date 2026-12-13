// 1. Clase Entidad: Producto con trazabilidad de lote y vencimiento
class ProductoLote {
    constructor(codigo, nombre, lote, fechaVencimiento, stockActual, stockMinimo, precioUnitario) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.lote = lote;
        this.fechaVencimiento = new Date(fechaVencimiento);
        this.stockActual = stockActual;
        this.stockMinimo = stockMinimo;
        this.precioUnitario = precioUnitario;
    }

    obtenerEstadoStock() {
        if (this.stockActual <= 0) return "Agotado";
        if (this.stockActual <= this.stockMinimo) return "Stock Bajo";
        return "Óptimo";
    }

    descontarUnidades(cantidad) {
        if (cantidad > this.stockActual) {
            throw new Error(`Stock insuficiente para ${this.nombre}. Disponible: ${this.stockActual}`);
        }
        this.stockActual -= cantidad;
    }
}

// 2. Clase Línea de Factura: Ítem dentro del carrito POS
class ItemCarrito {
    constructor(productoLote, cantidad = 1) {
        this.producto = productoLote;
        this.cantidad = cantidad;
    }

    calcularSubtotal() {
        return this.producto.precioUnitario * this.cantidad;
    }
}

// 3. Clase Gestora: Control de inventario FEFO y métricas gerenciales
class GestorInventarioFEFO {
    constructor() {
        this.catalogo = [];
    }

    registrarLote(productoLote) {
        this.catalogo.push(productoLote);
    }

    obtenerProductosOrdenadosFEFO() {
        return [...this.catalogo].sort((a, b) => a.fechaVencimiento - b.fechaVencimiento);
    }

    buscarPorCodigo(codigo) {
        return this.catalogo.find(item => item.codigo === codigo);
    }

    obtenerResumenGerencial() {
        const alertas = this.catalogo.filter(p => p.stockActual <= p.stockMinimo).length;
        return {
            lineaBaseMinutos: 15,
            tiempoObjetivoMinutos: 9,
            productosActivos: this.catalogo.length,
            alertasStock: alertas
        };
    }
}

// 4. Clase Controladora: Orquesta el Módulo POS y la lógica de venta
class SistemaPOSInvTech {
    constructor(gestorInventario) {
        this.inventario = gestorInventario;
        this.carrito = [];
        this.operadorActivo = "Salomé Ramírez (Admin)";
    }

    agregarAlCarrito(codigoProducto) {
        const producto = this.inventario.buscarPorCodigo(codigoProducto);
        if (!producto) return { exito: false, mensaje: "Producto no encontrado." };

        if (producto.stockActual <= 0) {
            return {
                exito: false,
                mensaje: "Regla de Negocio: No se puede vender el producto. Stock agotado."
            };
        }

        const itemExistente = this.carrito.find(i => i.producto.codigo === codigoProducto);
        if (itemExistente) {
            if (itemExistente.cantidad < producto.stockActual) {
                itemExistente.cantidad += 1;
            } else {
                return { exito: false, mensaje: "No hay más stock disponible para este lote." };
            }
        } else {
            this.carrito.push(new ItemCarrito(producto, 1));
        }
        return { exito: true, mensaje: `${producto.nombre} añadido al carrito.` };
    }

    calcularTotalFactura() {
        return this.carrito.reduce((acumulado, item) => acumulado + item.calcularSubtotal(), 0);
    }

    procesarVentaYDescontarStock() {
        if (this.carrito.length === 0) {
            return { exito: false, mensaje: "El carrito de facturación está vacío." };
        }
        const totalCobrado = this.calcularTotalFactura();
        this.carrito.forEach(item => item.producto.descontarUnidades(item.cantidad));
        this.carrito = [];
        return {
            exito: true,
            total: totalCobrado,
            mensaje: `Venta procesada con éxito por $${totalCobrado.toLocaleString("es-CO")} COP.`
        };
    }
}

// Inicialización sincronizada con los productos y lotes del prototipo InvTech v1.0
const gestorInvTech = new GestorInventarioFEFO();
gestorInvTech.registrarLote(new ProductoLote("P01", "Arroz Diana 1kg", "LOTE-A101", "2026-11-30", 25, 10, 4200));
gestorInvTech.registrarLote(new ProductoLote("P02", "Aceite Girasol 1000ml", "LOTE-B202", "2026-08-15", 4, 5, 12500));
gestorInvTech.registrarLote(new ProductoLote("P03", "Azúcar Incauca 1kg", "LOTE-C303", "2027-02-10", 15, 10, 3800));

const posInvTech = new SistemaPOSInvTech(gestorInvTech);
