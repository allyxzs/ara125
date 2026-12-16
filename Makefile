.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara125 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara125 demo

grafico:
	./bin/ara125 grafico > assets/grafico.svg

serve:
	./bin/ara125 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara125 grafico > /tmp/ara125-grafico-check.svg
	diff assets/grafico.svg /tmp/ara125-grafico-check.svg
	./bin/ara125 demo > /dev/null
	./bin/ara125 analisar exemplo/artigo.json > /dev/null

clean:
	rm -rf node_modules dist
