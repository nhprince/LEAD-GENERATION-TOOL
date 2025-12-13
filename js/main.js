document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.product-grid')) {
        fetch('/products.json')
            .then(response => response.json())
            .then(products => {
                const productGrid = document.querySelector('.product-grid');
                const fetchPromises = products.map(product =>
                    fetch(product.path).then(response => response.text())
                );

                Promise.all(fetchPromises)
                    .then(markdowns => {
                        const productGridHTML = markdowns.map((md, index) => {
                            const frontmatter = parseFrontmatter(md);
                            const productPath = products[index].path;
                            return `
                                <div class="product-card">
                                    <a href="/product.html?product=${productPath}">
                                        <img src="${frontmatter.image}" alt="${frontmatter.title}">
                                        <h3>${frontmatter.title}</h3>
                                        <p class="price">$${frontmatter.price}</p>
                                        <span class="view-button">View Details</span>
                                    </a>
                                </div>
                            `;
                        }).join('');
                        productGrid.innerHTML = productGridHTML;
                    });
            });
    }

    if (document.querySelector('.product-page')) {
        const urlParams = new URLSearchParams(window.location.search);
        const productPath = urlParams.get('product');

        if (productPath) {
            fetch(productPath)
                .then(response => response.text())
                .then(md => {
                    setTimeout(() => {
                        const frontmatter = parseFrontmatter(md);
                        document.querySelector('.product-title').textContent = frontmatter.title;
                        document.querySelector('.product-price').textContent = `$${frontmatter.price}`;
                        document.querySelector('.product-description').innerHTML = marked.parse(frontmatter.body);
                        document.querySelector('.product-image').innerHTML = `<img src="${frontmatter.image}" alt="${frontmatter.title}">`;

                        const whatsappLink = `https://wa.me/?text=I'm interested in the ${frontmatter.title}`;
                        const messengerLink = `https://m.me/?text=I'm interested in the ${frontmatter.title}`;
                        document.querySelector('.whatsapp-button').href = whatsappLink;
                        document.querySelector('.messenger-button').href = messengerLink;
                    }, 100);
                });
        }
    }
});

function parseFrontmatter(markdown) {
    const frontmatterRegex = /^---\s*([\s\S]*?)\s*---/;
    const match = frontmatterRegex.exec(markdown);
    const frontmatter = {};
    if (match) {
        const yaml = match[1];
        yaml.split('\n').forEach(line => {
            const [key, ...value] = line.split(':');
            if (key && value.length > 0) {
                frontmatter[key.trim()] = value.join(':').trim().replace(/"/g, '');
            }
        });
    }
    const body = markdown.replace(frontmatterRegex, '').trim();
    frontmatter.body = body;
    return frontmatter;
}

// The marked.js library is now included directly in product.html
