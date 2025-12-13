import os
import json

def generate_product_json():
    products_dir = '_products'
    products_list = []
    if os.path.exists(products_dir):
        for filename in os.listdir(products_dir):
            if filename.endswith('.md'):
                products_list.append({'path': os.path.join(products_dir, filename)})

    with open('products.json', 'w') as f:
        json.dump(products_list, f, indent=2)

if __name__ == '__main__':
    generate_product_json()
    print("products.json has been generated successfully.")
