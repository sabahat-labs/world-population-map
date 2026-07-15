const map = L.map('map',{
    zoomControl:false
});

const startingPoint = [20, 0];
const startingZoom = 2;

map.setView(startingPoint, startingZoom);

const tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
});
map.addLayer(tileLayer);



var geoJSONLayer;
var selectedFeature = null;
fetch('data/countries.json').then(function (response) {
    return response.json();
}).then(function (data) {
    console.log(data);
    geoJSONLayer = L.geoJSON(data, {
        style: function (feature) {
            return {
                fillColor: getPopulationColor(feature.properties.POP_EST),
                fillOpacity: 0.7,
                color: 'black',
                weight: 1
            }
        },
        onEachFeature: function (feature, layer) {
            layer.on('click', function (event) {
                var clickedFeature = event.target;
                if (selectedFeature) {
                    selectedFeature.setStyle({
                        fillOpacity: 1,
                        weight: 1
                    })
                }
                selectedFeature = clickedFeature;
                clickedFeature.setStyle({
                    fillOpacity: 1,
                    weight: 3
                });
                infoContainer.innerHTML = `
                <h2>${feature.properties.NAME}</h2>
                <p>Population: ${feature.properties.POP_EST}</p>
                <p>Continent: ${feature.properties.CONTINENT}</p>
                <p>Population Rank: ${feature.properties.POP_RANK}</p>
                `
                map.flyToBounds(clickedFeature.getBounds());
            })
        }

    }).addTo(map);
}).catch(function (error) {
    console.error('Error Loading goeJSON: ', error);
});


function getPopulationColor(pop) {
    if (pop >= 1000000000) return '#800026'; // 1B+
    if (pop >= 500000000) return '#BD0026'; // 500M - 1B
    if (pop >= 200000000) return '#E31A1C'; // 200M - 500M
    if (pop >= 100000000) return '#FC4E2A'; // 100M - 200M
    if (pop >= 50000000) return '#FD8D3C'; // 50M - 100M
    if (pop >= 10000000) return '#FEB24C'; // 10M - 50M
    if (pop >= 1000000) return '#FED976'; // 1M - 10M
    return '#FFEDA0';                        // < 1M
}


const resetControl = L.control({
    position:'bottomright'
});

resetControl.onAdd = function(map){
    const container = L.DomUtil.create('div', 'reset-control');
    const button = L.DomUtil.create('button', 'reset-button', container);
    button.innerText = 'Reset View';
    button.addEventListener('click', function(event){
        map.setView(startingPoint, startingZoom);
        L.DomEvent.stop(event);
    });
    return container;
}

resetControl.addTo(map);

resetControl.onRemove = function(){
    console.log('control removed');
}


const populationRanges = [
    { label: '≥ 1B', color: '#800026' },
    { label: '500M–999M', color: '#BD0026' },
    { label: '200M–499M', color: '#E31A1C' },
    { label: '100M–199M', color: '#FC4E2A' },
    { label: '50M–99M', color: '#FD8D3C' },
    { label: '10M–49M', color: '#FEB24C' },
    { label: '1M–9.9M', color: '#FED976' },
    { label: '< 1M', color: '#FFEDA0' }
];

const legendControl = L.control({
    position: 'bottomleft'
});

legendControl.onAdd = function(map){
    const container = L.DomUtil.create('div', 'legend-control');
    const title = L.DomUtil.create('h3', '', container);
    title.innerText = 'Population Ranges';

    populationRanges.forEach(function(range){
        const item = L.DomUtil.create('div', 'legend-item', container);

        const colorBox = L.DomUtil.create('span', 'legend-color', item);
        colorBox.style.backgroundColor = range.color;

        const label = L.DomUtil.create('span', 'legend-label', item);
        label.innerText = range.label;
    });

    L.DomEvent.disableClickPropagation(container);
    return container;
}

legendControl.addTo(map);



const searchControl = L.control({
    position:'topleft'
});

searchControl.onAdd = function(map){
    const container = L.DomUtil.create('div', 'search-control');
    const searchInput = L.DomUtil.create('input', 'search-input', container);
    searchInput.type = 'text';
    searchInput.placeholder = 'Search countries...';
    searchInput.addEventListener('keyup', function (event) {
        var searchTerm = searchInput.value.toLowerCase();
        geoJSONLayer.eachLayer(function (layer) {
            if (layer.feature.properties.NAME.toLowerCase().includes(searchTerm)) {
                layer.fire('click');
            }
        })
    });
    L.DomEvent.disableClickPropagation(container);
    return container;

}

searchControl.addTo(map);



var infoContainer;

const infoControl = L.control({
    position:'topright'
});

infoControl.onAdd = function(map){
    infoContainer = L.DomUtil.create('div', 'info-control');
    infoContainer.innerHTML = 'Click a country to see details';
    L.DomEvent.disableClickPropagation(infoContainer);
    return infoContainer;
}

infoControl.addTo(map);