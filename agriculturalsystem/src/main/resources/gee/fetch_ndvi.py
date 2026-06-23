import ee
import csv
import sys
from datetime import datetime, timedelta

def main():
    key_path = sys.argv[1]
    lon = float(sys.argv[2])
    lat = float(sys.argv[3])
    start_date = sys.argv[4]
    end_date = sys.argv[5]

    credentials = ee.ServiceAccountCredentials('', key_path)
    ee.Initialize(credentials)

    end_date_extended = (datetime.strptime(end_date, '%Y-%m-%d') + timedelta(days=1)).strftime('%Y-%m-%d')

    point = ee.Geometry.Point(lon, lat)
    collection = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED') \
        .filterBounds(point) \
        .filterDate(start_date, end_date_extended) \
        .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))

    def compute_ndvi(image):
        ndvi = image.normalizedDifference(['B8', 'B4']).rename('NDVI')
        return image.addBands(ndvi)

    ndvi_collection = collection.map(compute_ndvi).select('NDVI')

    def extract_stats(image):
        date = image.date().format('YYYY-MM-dd')
        mean = image.reduceRegion(
            reducer=ee.Reducer.mean(),
            geometry=point.buffer(100),
            scale=10,
            maxPixels=1e9
        ).get('NDVI')
        return ee.Feature(None, {'date': date, 'ndvi': mean})

    stats = ndvi_collection.map(extract_stats).getInfo()

    writer = csv.writer(sys.stdout)
    writer.writerow(['date', 'ndvi'])
    for feat in stats['features']:
        props = feat['properties']
        if props['ndvi'] is not None:
            writer.writerow([props['date'], props['ndvi']])

if __name__ == '__main__':
    main()