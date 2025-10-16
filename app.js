const express = require('express');
const fileUpload = require('express-fileupload');
const session = require('express-session');
const { engine } = require('express-handlebars')
const mainRoutes = require('./routes/mainRoutes')
const produtoRoutes = require('./routes/produtoRoutes')
const fornecedorRoutes = require('./routes/fornecedorRoutes')
const vendasRoutes = require('./routes/vendasRoutes')
const clienteRoutes = require('./routes/clienteRoutes')
const usuarioRoutes = require('./routes/usuarioRoutes')

const port = 5000
const app = express()

app.use(session({
    secret: 'sssshhh',
    resave: false,
    saveUninitialized: false
}));

app.use('/css', express.static('public/css'))
app.use('/imagens', express.static('./public/imagens'))
app.use('/bootstrap', express.static('node_modules/bootstrap/dist'))


app.engine('hbs', engine({
    helpers: {
        condicionalIgualdade: function(v1, v2, options) {
            return (v1 == v2) ? options.fn(this) : options.inverse(this);
        },
        // helper eq para uso em subexpressões: {{#if (eq pagina 'fornecedores')}}
        eq: function (v1, v2) {
            return v1 == v2;
        }
    }
}))
app.set('view engine', 'hbs')
app.set('views', './views')

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(fileUpload())
app.use('/', mainRoutes)
app.use('/produto', produtoRoutes)
app.use('/fornecedor', fornecedorRoutes)
app.use('/venda', vendasRoutes)
app.use('/cliente', clienteRoutes)
app.use('/usuario', usuarioRoutes)

app.listen(port, () => {
    console.log(`Servidor rodando na URL http://localhost:${port}/dashboard`)
})