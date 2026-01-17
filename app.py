from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from datetime import datetime

app = Flask(__name__, template_folder='templates', static_folder='static')
app.secret_key = 'outsurge_secret_key_2026'

# MOCK DATA - товары
PRODUCTS = [
    {'id': 1, 'name': 'OutSurge Classic T-Shirt', 'price': 49.99, 'category': 'shirts', 'collection': 'classic', 'sizes': ['XS', 'S', 'M', 'L', 'XL'], 'description': 'Премиум хлопковая футболка'},
    {'id': 2, 'name': 'OutSurge Hoodie', 'price': 89.99, 'category': 'hoodies', 'collection': 'classic', 'sizes': ['S', 'M', 'L', 'XL'], 'description': 'Уютная толстовка'},
    {'id': 3, 'name': 'OutSurge Track Pants', 'price': 79.99, 'category': 'pants', 'collection': 'active', 'sizes': ['XS', 'S', 'M', 'L', 'XL'], 'description': 'Спортивные штаны'},
    {'id': 4, 'name': 'OutSurge Cap', 'price': 29.99, 'category': 'accessories', 'collection': 'classic', 'sizes': ['One Size'], 'description': 'Классическая кепка'},
    {'id': 5, 'name': 'OutSurge Backpack', 'price': 99.99, 'category': 'accessories', 'collection': 'active', 'sizes': ['One Size'], 'description': 'Функциональный рюкзак'},
    {'id': 6, 'name': 'OutSurge Jacket', 'price': 149.99, 'category': 'jackets', 'collection': 'premium', 'sizes': ['S', 'M', 'L', 'XL'], 'description': 'Премиум куртка'},
]

FAQ_DATA = [
    {'category': 'Доставка', 'questions': [
        {'q': 'Как долго доставляются товары?', 'a': 'Стандартная доставка занимает 5-7 рабочих дней. Срочная доставка доступна за дополнительную плату.'},
        {'q': 'Доставляете ли вы за границу?', 'a': 'Да, мы доставляем по всему миру. Стоимость доставки зависит от страны и веса посылки.'},
        {'q': 'Можно ли отследить мой заказ?', 'a': 'Да, после отправки вы получите номер отслеживания по email.'}
    ]},
    {'category': 'Возвраты & Обмены', 'questions': [
        {'q': 'Какова ваша политика возвратов?', 'a': 'У вас есть 30 дней для возврата товара в оригинальном состоянии с бирками.'},
        {'q': 'Как оформить возврат?', 'a': 'Свяжитесь с нашей поддержкой через email с номером заказа.'},
        {'q': 'Кто платит за возврат?', 'a': 'Если товар был доставлен неправильно или дефектен, мы берём стоимость доставки на себя.'}
    ]},
    {'category': 'Размеры & Материалы', 'questions': [
        {'q': 'Как узнать свой размер?', 'a': 'Посмотрите нашу таблицу размеров на странице "Размеры & Уход". Все размеры указаны в сантиметрах.'},
        {'q': 'Из какого материала сделана одежда?', 'a': '100% хлопок для футболок, смесь хлопка и полиэстера для толстовок.'},
        {'q': 'Вещи садятся после стирки?', 'a': 'При правильном уходе (холодная вода, низкая температура) вещи практически не сужаются.'}
    ]},
    {'category': 'Оплата', 'questions': [
        {'q': 'Какие способы оплаты вы принимаете?', 'a': 'Кредитные карты (Visa, Mastercard), PayPal и банковский перевод.'},
        {'q': 'Безопасна ли оплата на вашем сайте?', 'a': 'Да, мы используем 256-bit SSL шифрование для защиты ваших данных.'},
        {'q': 'Могу ли я оплатить при доставке?', 'a': 'Не на данный момент, но мы планируем добавить эту опцию в ближайшее время.'}
    ]}
]

# ROUTES
@app.route('/')
def index():
    return render_template('index.html', products=PRODUCTS)

@app.route('/catalog')
def catalog():
    return render_template('catalog.html', products=PRODUCTS)

@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/guide')
def guide():
    return render_template('guide.html')

@app.route('/faq')
def faq():
    return render_template('faq.html', faq_data=FAQ_DATA)

@app.route('/privacy')
def privacy():
    return render_template('privacy.html')

@app.route('/terms')
def terms():
    return render_template('terms.html')

@app.route('/returns')
def returns():
    return render_template('returns.html')

@app.route('/shipping')
def shipping():
    return render_template('shipping.html')

@app.route('/search')
def search():
    query = request.args.get('q', '').lower()
    category = request.args.get('category', '')
    results = PRODUCTS
    if query:
        results = [p for p in results if query in p['name'].lower() or query in p['description'].lower()]
    if category:
        results = [p for p in results if p['category'] == category]
    return render_template('search.html', products=results, query=query)

@app.route('/collections')
def collections():
    return render_template('collections.html', products=PRODUCTS)

@app.route('/cart')
def cart():
    # Очистка некорректных элементов
    if 'cart' in session:
        session['cart'] = [item for item in session['cart'] if item.get('product_id') and item.get('size')]
        session.modified = True
    cart_items = session.get('cart', [])
    
    # Получаем цены товаров
    products_dict = {p['id']: p for p in PRODUCTS}
    for item in cart_items:
        product = products_dict.get(item['product_id'])
        if product:
            item['price'] = product['price']
            item['name'] = product['name']
    
    return render_template('cart.html', cart_items=cart_items, products=products_dict)


@app.route('/api/cart/add', methods=['POST'])
def add_to_cart():
    data = request.json
    product_id = data.get('product_id')
    size = data.get('size')
    quantity = data.get('quantity', 1)
    if 'cart' not in session:
        session['cart'] = []
    for item in session['cart']:
        if item['product_id'] == product_id and item['size'] == size:
            item['quantity'] += quantity
            session.modified = True
            return jsonify({'success': True})
    session['cart'].append({'product_id': product_id, 'size': size, 'quantity': quantity})
    session.modified = True
    return jsonify({'success': True})

@app.route('/checkout')
def checkout():
    cart_items = session.get('cart', [])
    if not cart_items:
        return redirect(url_for('cart'))
    return render_template('checkout.html', cart_items=cart_items)

@app.route('/login')
def login():
    return render_template('login.html')

@app.route('/register')
def register():
    return render_template('register.html')

@app.route('/account')
def account():
    if 'user' not in session:
        return redirect(url_for('login'))
    return render_template('account.html', user=session['user'])

@app.route('/api/login', methods=['POST'])
def api_login():
    data = request.json
    email = data.get('email')
    password = data.get('password')
    if email and password:
        session['user'] = {'email': email, 'name': email.split('@')[0], 'created': datetime.now().strftime('%d.%m.%Y')}
        session.modified = True
        return jsonify({'success': True, 'redirect': url_for('account')})
    return jsonify({'success': False, 'error': 'Ошибка'})

@app.route('/logout')
def logout():
    session.pop('user', None)
    return redirect(url_for('index'))

@app.route('/api/cart/update', methods=['POST'])
def update_cart_quantity():
    data = request.json
    product_id = data.get('product_id')
    size = data.get('size')
    quantity = data.get('quantity')
    
    if 'cart' not in session:
        return jsonify({'success': False})
    
    for item in session['cart']:
        if item['product_id'] == product_id and item['size'] == size:
            item['quantity'] = quantity
            session.modified = True  # ← ВАЖНО
            return jsonify({'success': True})
    
    return jsonify({'success': False})

@app.route('/api/cart/remove', methods=['POST'])
def remove_from_cart():
    data = request.json
    product_id = data.get('product_id')
    size = data.get('size')
    
    if 'cart' not in session:
        return jsonify({'success': False})
    
    session['cart'] = [
        item for item in session['cart'] 
        if not (item['product_id'] == product_id and item['size'] == size)
    ]
    session.modified = True  # ← ВАЖНО
    return jsonify({'success': True})



if __name__ == '__main__':
    app.run(debug=True)
